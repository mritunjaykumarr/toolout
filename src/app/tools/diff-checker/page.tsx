"use client";

import React, { useState, useMemo } from "react";
import {
  ArrowLeftRight,
  Copy,
  Check,
  Trash2,
  SplitSquareVertical,
  ShieldCheck,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { ToolShell, Badge } from "@/components/tool-shell";

interface DiffLine {
  type: "added" | "removed" | "unchanged";
  leftNum?: number;
  rightNum?: number;
  content: string;
}

interface SplitRow {
  left?: DiffLine;
  right?: DiffLine;
}

interface WordToken {
  text: string;
  changed: boolean;
}

function computeWordDiff(
  a: string,
  b: string
): { leftTokens: WordToken[]; rightTokens: WordToken[] } {
  const tokensA = a.split(/(\s+)/);
  const tokensB = b.split(/(\s+)/);

  if (tokensA.length * tokensB.length > 4000) {
    return {
      leftTokens: [{ text: a, changed: true }],
      rightTokens: [{ text: b, changed: true }],
    };
  }

  const n = tokensA.length;
  const m = tokensB.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array(m + 1).fill(0)
  );

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (tokensA[i - 1] === tokensB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const leftRev: WordToken[] = [];
  const rightRev: WordToken[] = [];
  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && tokensA[i - 1] === tokensB[j - 1]) {
      leftRev.push({ text: tokensA[i - 1], changed: false });
      rightRev.push({ text: tokensB[j - 1], changed: false });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      rightRev.push({ text: tokensB[j - 1], changed: true });
      j--;
    } else {
      leftRev.push({ text: tokensA[i - 1], changed: true });
      i--;
    }
  }

  return {
    leftTokens: leftRev.reverse(),
    rightTokens: rightRev.reverse(),
  };
}

export default function DiffCheckerPage() {
  const [originalText, setOriginalText] = useState(`function calculatePricing(basePrice, taxRate) {
  const tax = basePrice * taxRate;
  const total = basePrice + tax;
  console.log("Total computed: " + total);
  return total;
}`);

  const [modifiedText, setModifiedText] = useState(`function calculatePricing(basePrice, taxRate, discount = 0) {
  const subtotal = Math.max(0, basePrice - discount);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;
  console.info("Pricing calculation completed:", { subtotal, tax, total });
  return total;
}`);

  const [viewMode, setViewMode] = useState<"split" | "unified">("split");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [copied, setCopied] = useState(false);

  const diffResult = useMemo(() => {
    if (!originalText && !modifiedText) {
      return { lines: [] as DiffLine[], splitRows: [] as SplitRow[], additions: 0, deletions: 0 };
    }

    const origLines = originalText.split("\n");
    const modLines = modifiedText.split("\n");

    const norm = (line: string) => {
      let l = line;
      if (ignoreWhitespace) l = l.trim().replace(/\s+/g, " ");
      if (ignoreCase) l = l.toLowerCase();
      return l;
    };

    const n = origLines.length;
    const m = modLines.length;

    const dp: number[][] = Array.from({ length: n + 1 }, () =>
      new Array(m + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (norm(origLines[i - 1]) === norm(modLines[j - 1])) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    const result: DiffLine[] = [];
    let i = n;
    let j = m;

    while (i > 0 || j > 0) {
      if (
        i > 0 &&
        j > 0 &&
        norm(origLines[i - 1]) === norm(modLines[j - 1])
      ) {
        result.unshift({
          type: "unchanged",
          leftNum: i,
          rightNum: j,
          content: modLines[j - 1],
        });
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        result.unshift({
          type: "added",
          rightNum: j,
          content: modLines[j - 1],
        });
        j--;
      } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
        result.unshift({
          type: "removed",
          leftNum: i,
          content: origLines[i - 1],
        });
        i--;
      }
    }

    // Build aligned side-by-side rows pairing consecutive removed/added hunks
    const splitRows: SplitRow[] = [];
    let idx = 0;
    while (idx < result.length) {
      const cur = result[idx];
      if (cur.type === "unchanged") {
        splitRows.push({ left: cur, right: cur });
        idx++;
      } else {
        const removedChunk: DiffLine[] = [];
        const addedChunk: DiffLine[] = [];
        while (idx < result.length && result[idx].type !== "unchanged") {
          if (result[idx].type === "removed") removedChunk.push(result[idx]);
          else addedChunk.push(result[idx]);
          idx++;
        }
        const maxLen = Math.max(removedChunk.length, addedChunk.length);
        for (let k = 0; k < maxLen; k++) {
          splitRows.push({
            left: removedChunk[k],
            right: addedChunk[k],
          });
        }
      }
    }

    const additions = result.filter((r) => r.type === "added").length;
    const deletions = result.filter((r) => r.type === "removed").length;

    return { lines: result, splitRows, additions, deletions };
  }, [originalText, modifiedText, ignoreWhitespace, ignoreCase]);

  const handleSwap = () => {
    const temp = originalText;
    setOriginalText(modifiedText);
    setModifiedText(temp);
  };

  const handleClear = () => {
    setOriginalText("");
    setModifiedText("");
  };

  const copyDiffSummary = () => {
    const summary = diffResult.lines
      .map((l) => {
        const prefix = l.type === "added" ? "+ " : l.type === "removed" ? "- " : "  ";
        return prefix + l.content;
      })
      .join("\n");
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Developer", href: "/tools" },
        { label: "Diff Checker" },
      ]}
      eyebrow="DEVELOPER TOOL · TEXT & CODE COMPARE"
      title="Online Diff Checker & Comparator."
      italicTitleWord="Comparator."
      description="Instantly compare two text files or code snippets side-by-side and highlight additions, deletions, and intra-line edits in your browser."
      processingMode="client"
      workspace={
        <div className="space-y-6">
          {/* Framed Dual-Pane Input Workspace */}
          <div className="editorial-framed-workspace">
            <div className="editorial-pane-toolbar">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>Swap Texts</span>
                </button>

                <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={ignoreWhitespace}
                    onChange={(e) => setIgnoreWhitespace(e.target.checked)}
                    className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                  />
                  <span>Ignore Whitespace</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={ignoreCase}
                    onChange={(e) => setIgnoreCase(e.target.checked)}
                    className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer"
                  />
                  <span>Ignore Case</span>
                </label>
              </div>

              {(originalText || modifiedText) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="theme-link inline-flex items-center gap-1.5 text-[13px] font-semibold bg-transparent border-0 p-0 cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
              {/* Original (Before) */}
              <div className="flex flex-col min-w-0">
                <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-[var(--border-soft)] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text)] inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--danger)]" aria-hidden="true" />
                    <span>Original (Before)</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    {originalText ? originalText.split("\n").length : 0} lines
                  </span>
                </div>
                <label htmlFor="diff-original-input" className="sr-only">
                  Original source text
                </label>
                <textarea
                  id="diff-original-input"
                  value={originalText}
                  onChange={(e) => setOriginalText(e.target.value)}
                  placeholder="Paste original source text here..."
                  className="w-full h-56 p-4 bg-[var(--input)] text-[var(--text)] placeholder:text-[var(--text-3)] outline-none font-mono text-[13px] leading-relaxed resize-y border-0"
                />
              </div>

              {/* Modified (After) */}
              <div className="flex flex-col min-w-0">
                <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b border-[var(--border-soft)] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text)] inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--success)]" aria-hidden="true" />
                    <span>Modified (After)</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    {modifiedText ? modifiedText.split("\n").length : 0} lines
                  </span>
                </div>
                <label htmlFor="diff-modified-input" className="sr-only">
                  Modified text
                </label>
                <textarea
                  id="diff-modified-input"
                  value={modifiedText}
                  onChange={(e) => setModifiedText(e.target.value)}
                  placeholder="Paste modified or updated text here..."
                  className="w-full h-56 p-4 bg-[var(--input)] text-[var(--text)] placeholder:text-[var(--text-3)] outline-none font-mono text-[13px] leading-relaxed resize-y border-0"
                />
              </div>
            </div>
          </div>

          {/* Framed Diff Output Canvas */}
          <div className="editorial-framed-workspace">
            <div className="editorial-pane-toolbar">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="tablist"
                  aria-label="Diff layout view"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "split"}
                    onClick={() => setViewMode("split")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      viewMode === "split"
                        ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                        : "text-[var(--text-2)] hover:text-[var(--text)]"
                    }`}
                  >
                    Split View
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "unified"}
                    onClick={() => setViewMode("unified")}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      viewMode === "unified"
                        ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                        : "text-[var(--text-2)] hover:text-[var(--text)]"
                    }`}
                  >
                    Unified View
                  </button>
                </div>

                <Badge variant="success" size="sm" className="font-mono">
                  +{diffResult.additions} added
                </Badge>
                <Badge variant="danger" size="sm" className="font-mono">
                  -{diffResult.deletions} removed
                </Badge>
              </div>

              <button
                type="button"
                disabled={diffResult.lines.length === 0}
                onClick={copyDiffSummary}
                className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ml-auto"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied Diff</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Diff</span>
                  </>
                )}
              </button>
            </div>

            {diffResult.lines.length > 0 ? (
              viewMode === "split" ? (
                <div className="overflow-auto max-h-[560px] bg-[var(--input)] min-w-0">
                  <div className="min-w-[660px] divide-y divide-[var(--border-soft)] font-mono text-[13px]">
                    {diffResult.splitRows.map((row, idx) => {
                      const isPairedChange =
                        row.left?.type === "removed" && row.right?.type === "added";
                      const wordTokens = isPairedChange
                        ? computeWordDiff(row.left!.content, row.right!.content)
                        : null;

                      return (
                        <div
                          key={idx}
                          className="grid grid-cols-2 divide-x-[1.5px] divide-[var(--border-soft)]"
                        >
                          {/* Left Cell */}
                          <div
                            className={`flex items-start py-1.5 px-2.5 min-w-0 ${
                              row.left?.type === "removed"
                                ? "bg-[var(--danger-soft)] text-[var(--text)]"
                                : !row.left
                                ? "bg-[var(--surface-2)]/60 text-[var(--text-3)]"
                                : "text-[var(--text)]"
                            }`}
                          >
                            <span className="w-9 shrink-0 text-right pr-2.5 select-none text-[var(--text-3)] text-xs">
                              {row.left?.leftNum ?? ""}
                            </span>
                            <span
                              className={`w-5 shrink-0 text-center select-none font-bold ${
                                row.left?.type === "removed"
                                  ? "text-[var(--danger)]"
                                  : "text-[var(--text-3)]"
                              }`}
                            >
                              {row.left?.type === "removed" ? "-" : " "}
                            </span>
                            <pre className="flex-1 min-w-0 m-0 whitespace-pre-wrap break-words font-mono leading-relaxed pl-1">
                              {wordTokens
                                ? wordTokens.leftTokens.map((t, k) => (
                                    <span
                                      key={k}
                                      className={
                                        t.changed
                                          ? "bg-[var(--danger)]/20 text-[var(--danger)] font-semibold rounded px-0.5"
                                          : undefined
                                      }
                                    >
                                      {t.text}
                                    </span>
                                  ))
                                : row.left?.content ?? " "}
                            </pre>
                          </div>

                          {/* Right Cell */}
                          <div
                            className={`flex items-start py-1.5 px-2.5 min-w-0 ${
                              row.right?.type === "added"
                                ? "bg-[var(--success-soft)] text-[var(--text)]"
                                : !row.right
                                ? "bg-[var(--surface-2)]/60 text-[var(--text-3)]"
                                : "text-[var(--text)]"
                            }`}
                          >
                            <span className="w-9 shrink-0 text-right pr-2.5 select-none text-[var(--text-3)] text-xs">
                              {row.right?.rightNum ?? ""}
                            </span>
                            <span
                              className={`w-5 shrink-0 text-center select-none font-bold ${
                                row.right?.type === "added"
                                  ? "text-[var(--success)]"
                                  : "text-[var(--text-3)]"
                              }`}
                            >
                              {row.right?.type === "added" ? "+" : " "}
                            </span>
                            <pre className="flex-1 min-w-0 m-0 whitespace-pre-wrap break-words font-mono leading-relaxed pl-1">
                              {wordTokens
                                ? wordTokens.rightTokens.map((t, k) => (
                                    <span
                                      key={k}
                                      className={
                                        t.changed
                                          ? "bg-[var(--success)]/25 text-[var(--success)] font-semibold rounded px-0.5"
                                          : undefined
                                      }
                                    >
                                      {t.text}
                                    </span>
                                  ))
                                : row.right?.content ?? " "}
                            </pre>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="overflow-auto max-h-[560px] bg-[var(--input)] divide-y divide-[var(--border-soft)] font-mono text-[13px] min-w-0">
                  {diffResult.lines.map((line, idx) => {
                    const isAdd = line.type === "added";
                    const isRem = line.type === "removed";
                    const rowClass = isAdd
                      ? "bg-[var(--success-soft)] text-[var(--text)]"
                      : isRem
                      ? "bg-[var(--danger-soft)] text-[var(--text)]"
                      : "text-[var(--text)] hover:bg-[var(--surface-2)]";

                    return (
                      <div key={idx} className={`flex items-start ${rowClass} py-1.5 px-3 min-w-0`}>
                        <span className="w-9 shrink-0 text-right pr-2.5 select-none text-[var(--text-3)] text-xs">
                          {line.leftNum ?? ""}
                        </span>
                        <span className="w-9 shrink-0 text-right pr-2.5 select-none text-[var(--text-3)] text-xs">
                          {line.rightNum ?? ""}
                        </span>
                        <span
                          className={`w-6 shrink-0 text-center select-none font-bold ${
                            isAdd
                              ? "text-[var(--success)]"
                              : isRem
                              ? "text-[var(--danger)]"
                              : "text-[var(--text-3)]"
                          }`}
                        >
                          {isAdd ? "+" : isRem ? "-" : " "}
                        </span>
                        <pre className="flex-1 min-w-0 m-0 whitespace-pre-wrap break-words font-mono leading-relaxed pl-1">
                          {line.content || " "}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="p-6 sm:p-8 bg-[var(--input)]">
                <EmptyState
                  icon={SplitSquareVertical}
                  badge="Side-by-Side Diff"
                  title="No differences to display"
                  description="Enter or paste original text on the left and modified text on the right to compute line-by-line differences."
                />
              </div>
            )}

            <div className="editorial-pane-status">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                <span>Myers LCS diff computed locally · {diffResult.lines.length} total rows</span>
              </span>
              <span className="font-mono text-xs text-[var(--text-3)]">
                {viewMode === "split" ? "Side-by-Side Split View" : "Unified Patch View"}
              </span>
            </div>
          </div>
        </div>
      }
      whyUseTitle="How Text & Code Diffing Works"
      whyUseIntro="When collaborating on software codebases, reviewing contractual agreements, or proofreading content drafts, identifying exact modifications between revisions is critical. ToolOut's Diff Checker detects insertions, deletions, and intra-line edits with zero server storage."
      whyUseFeatures={[
        {
          title: "Character & Word Highlighting",
          description:
            "Beyond full line-level diffs, intra-line word and character scanning pinpoints exact punctuation tweaks, variable renames, and spelling adjustments within modified rows.",
        },
        {
          title: "Split vs. Unified Modes",
          description:
            "Switch between side-by-side dual panes for comprehensive comparative reviews and unified git-style patch outputs for compact scrolling on smaller laptop displays.",
        },
        {
          title: "100% Client-Side Privacy",
          description:
            "Your draft text, proprietary code snippets, and confidential agreement clauses remain inside your browser sandbox. No input content is transmitted across public networks.",
        },
      ]}
      idealWorkflowsTitle="Popular Use Cases for Diff Verification"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Pre-Commit Code Reviews",
          description:
            "Spot unexpected formatting changes, accidental console logs, or stray debug variables before committing code to source control.",
        },
        {
          title: "Contract & Agreement Revisions",
          description:
            "Compare legal terms, privacy policy updates, and client proposals to verify that clauses were not altered without notice.",
        },
        {
          title: "JSON & Configuration Payload Audits",
          description:
            "Compare staging and production API JSON responses to pinpoint missing keys or corrupted nested structures.",
        },
      ]}
      faqs={[
        {
          question:
            "How does the diff algorithm identify added, removed, and modified lines?",
          answer:
            "The tool uses the Myers Diff Algorithm to compute the Longest Common Subsequence (LCS) between the original and modified inputs. Insertions are highlighted in green, deletions in red, and granular intra-line modifications in highlighted accents.",
        },
        {
          question:
            "Can I compare code snippets in different programming languages?",
          answer:
            "Yes. The diff checker works with plain text, HTML, JavaScript, Python, CSS, JSON, SQL, YAML, and markdown files. Whitespace sensitivity can be toggled to ignore trailing spaces or indentation differences.",
        },
        {
          question:
            "Are my sensitive code snippets or contracts stored on your server?",
          answer:
            "No. All text comparison calculations happen in your browser memory via client-side JavaScript. Neither the original nor modified drafts are uploaded to ToolOut servers.",
        },
        {
          question:
            "What is the difference between Split View and Unified View?",
          answer:
            "Split View presents original and revised versions side-by-side in synchronized columns, making it ideal for visual line alignment. Unified View interleaves additions and deletions in a single vertical stream, matching traditional Git patch output.",
        },
      ]}
      relatedToolIds={["word-counter", "case-converter", "json-formatter"]}
    />
  );
}
