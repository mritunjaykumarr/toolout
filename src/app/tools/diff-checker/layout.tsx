import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/diff-checker",
    "Free Online Diff Checker — Compare Text & Code Differences | ToolOut",
    "Find differences between two text files, code snippets, or documents in real-time. Side-by-side split view and unified view with character and word diff highlighting. 100% private."
  ),
  keywords: [
    "diff checker",
    "text compare",
    "compare text online",
    "code diff checker",
    "online diff tool",
    "diff comparison online",
    "find differences in text",
    "side by side text diff",
    "toolout diff checker",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/diff-checker#software",
      "name": "ToolOut Online Diff Checker & Text Comparator",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "Side-by-side and unified text comparison tool highlighting line-level and inline differences locally in browser memory.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Diff Checker", "item": "https://www.toolout.online/tools/diff-checker" },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How does the diff algorithm identify added, removed, and modified lines?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The tool uses the Myers Diff Algorithm to compute the Longest Common Subsequence (LCS) between the original and modified inputs. Insertions are highlighted in green, deletions in red, and granular intra-line modifications in darker highlight accents.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I compare code snippets in different programming languages?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. The diff checker works with plain text, HTML, JavaScript, Python, CSS, JSON, SQL, YAML, and markdown files. Whitespace sensitivity can be toggled to ignore trailing spaces or indentation differences.",
          },
        },
        {
          "@type": "Question",
          "name": "Are my sensitive code snippets or contracts stored on your server?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. All text comparison calculations happen in your browser memory via client-side JavaScript. Neither the original nor modified drafts are uploaded to ToolOut servers.",
          },
        },
        {
          "@type": "Question",
          "name": "What is the difference between Split View and Unified View?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Split View presents original and revised versions side-by-side in synchronized columns, making it ideal for visual line alignment. Unified View interleaves additions and deletions in a single vertical stream, matching traditional Git patch output.",
          },
        },
      ],
    },
  ],
};

export default function DiffCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
      <section className="safe-container py-12 text-zinc-300" aria-label="Diff Checker Guide and FAQs">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">How Text &amp; Code Diffing Works</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              When collaborating on software codebases, reviewing contractual agreements, or proofreading content drafts, identifying exact modifications between revisions is critical. ToolOut&apos;s Diff Checker detects insertions, deletions, and intra-line edits with zero server storage.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Character &amp; Word Highlighting</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Beyond full line-level diffs, intra-line word and character scanning pinpoints exact punctuation tweaks, variable renames, and spelling adjustments within modified rows.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Split vs. Unified Modes</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Switch between side-by-side dual panes for comprehensive comparative reviews and unified git-style patch outputs for compact scrolling on smaller laptop displays.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">100% Client-Side Privacy</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Your draft text, proprietary code snippets, and confidential agreement clauses remain inside your browser sandbox. No input content is transmitted across public networks.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-[#111113] p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Popular Use Cases for Diff Verification</h3>
            <ul className="list-disc pl-5 space-y-2 text-xs leading-5 text-zinc-400">
              <li><strong>Pre-Commit Code Reviews:</strong> Spot unexpected formatting changes, accidental console logs, or stray debug variables before committing code to source control.</li>
              <li><strong>Contract &amp; Agreement Revisions:</strong> Compare legal terms, privacy policy updates, and client proposals to verify that clauses were not altered without notice.</li>
              <li><strong>JSON &amp; Configuration Payload Audits:</strong> Compare staging and production API JSON responses to pinpoint missing keys or corrupted nested structures.</li>
            </ul>
          </div>

          <div className="border-t border-zinc-800 pt-8">
            <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">How does the diff algorithm identify added, removed, and modified lines?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  The tool uses the Myers Diff Algorithm to compute the Longest Common Subsequence (LCS) between the original and modified inputs. Insertions are highlighted in green, deletions in red, and granular intra-line modifications in darker highlight accents.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Can I compare code snippets in different programming languages?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Yes. The diff checker works with plain text, HTML, JavaScript, Python, CSS, JSON, SQL, YAML, and markdown files. Whitespace sensitivity can be toggled to ignore trailing spaces or indentation differences.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Are my sensitive code snippets or contracts stored on your server?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  No. All text comparison calculations happen in your browser memory via client-side JavaScript. Neither the original nor modified drafts are uploaded to ToolOut servers.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">What is the difference between Split View and Unified View?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Split View presents original and revised versions side-by-side in synchronized columns, making it ideal for visual line alignment. Unified View interleaves additions and deletions in a single vertical stream, matching traditional Git patch output.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
            <span>Related productivity tools:</span>
            <div className="flex gap-4">
              <Link href="/tools/word-counter" className="underline hover:text-white">Word Counter</Link>
              <Link href="/tools/case-converter" className="underline hover:text-white">Case Converter</Link>
              <Link href="/tools/json-formatter" className="underline hover:text-white">JSON Formatter</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
