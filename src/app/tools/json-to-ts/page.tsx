"use client";

import { useState, useMemo } from "react";
import {
  Copy,
  Check,
  Code2,
  FileCode2,
  ShieldCheck,
  AlertTriangle,
  Play,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { ToolShell } from "@/components/tool-shell";

const DEFAULT_JSON = `{
  "status": "success",
  "data": {
    "id": "usr_78942",
    "name": "Mritunjay Kumar",
    "email": "me@mritify.online",
    "role": "Lead Architect",
    "isVerified": true,
    "skills": ["React 19", "Next.js", "TypeScript", "Node.js"],
    "stats": {
      "projectsCompleted": 24,
      "uptimeRate": 99.99
    }
  }
}`;

function toPascalCase(str: string): string {
  const cleaned = str
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  if (!cleaned) return "RootType";
  return /^[0-9]/.test(cleaned) ? `Type${cleaned}` : cleaned;
}

function formatPropertyKey(key: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
}

function generateTypeScriptInterfaces(
  rawJson: string,
  rootNameInput: string
): { output: string; error: string | null; interfaceCount: number } {
  if (!rawJson.trim()) {
    return { output: "", error: null, interfaceCount: 0 };
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    const safeRoot = toPascalCase(rootNameInput || "RootInterface");
    const interfaces: string[] = [];
    const seenNames = new Set<string>();

    const uniqueName = (candidate: string): string => {
      const base = toPascalCase(candidate);
      if (!seenNames.has(base)) {
        seenNames.add(base);
        return base;
      }
      let idx = 2;
      while (seenNames.has(`${base}${idx}`)) idx++;
      const next = `${base}${idx}`;
      seenNames.add(next);
      return next;
    };

    const parseType = (val: unknown, suggestedName: string): string => {
      if (val === null) return "null";
      if (Array.isArray(val)) {
        if (val.length === 0) return "unknown[]";
        const allObjects = val.every(
          (item) => typeof item === "object" && item !== null && !Array.isArray(item)
        );
        if (allObjects) {
          const itemInterfaceName = uniqueName(`${suggestedName}Item`);
          const keyCounts = new Map<string, unknown[]>();
          for (const item of val as Record<string, unknown>[]) {
            for (const [k, v] of Object.entries(item)) {
              const list = keyCounts.get(k) || [];
              list.push(v);
              keyCounts.set(k, list);
            }
          }
          const fields: string[] = [];
          for (const [k, vals] of keyCounts.entries()) {
            const isOptional = vals.length < val.length;
            const fieldTypes = Array.from(
              new Set(vals.map((v) => parseType(v, `${itemInterfaceName}_${k}`)))
            );
            const combined = fieldTypes.join(" | ") || "unknown";
            fields.push(`  ${formatPropertyKey(k)}${isOptional ? "?" : ""}: ${combined};`);
          }
          interfaces.push(
            `export interface ${itemInterfaceName} {\n${fields.join("\n")}\n}`
          );
          return `${itemInterfaceName}[]`;
        }

        const itemTypes = Array.from(
          new Set(val.map((item) => parseType(item, `${suggestedName}Item`)))
        );
        if (itemTypes.length === 1) {
          return `${itemTypes[0]}[]`;
        }
        return `(${itemTypes.join(" | ")})[]`;
      }

      if (typeof val === "object") {
        const subName = uniqueName(suggestedName);
        const fields: string[] = [];
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          const fieldType = parseType(v, `${subName}_${k}`);
          fields.push(`  ${formatPropertyKey(k)}: ${fieldType};`);
        }
        interfaces.push(`export interface ${subName} {\n${fields.join("\n")}\n}`);
        return subName;
      }

      return typeof val;
    };

    const mainType = parseType(parsed, safeRoot);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      const code =
        interfaces.length > 0
          ? `${interfaces.reverse().join("\n\n")}\n\nexport type ${safeRoot} = ${mainType};`
          : `export type ${safeRoot} = ${mainType};`;
      return { output: code, error: null, interfaceCount: interfaces.length + 1 };
    }

    return {
      output: interfaces.reverse().join("\n\n"),
      error: null,
      interfaceCount: interfaces.length,
    };
  } catch (err: unknown) {
    return {
      output: "",
      error: err instanceof Error ? err.message : "Invalid JSON syntax",
      interfaceCount: 0,
    };
  }
}

export default function JsonToTsPage() {
  const [rootName, setRootName] = useState("UserResponse");
  const [jsonInput, setJsonInput] = useState(DEFAULT_JSON);
  const [copied, setCopied] = useState(false);

  const { output: tsOutput, error, interfaceCount } = useMemo(
    () => generateTypeScriptInterfaces(jsonInput, rootName),
    [jsonInput, rootName]
  );

  const copyOutput = () => {
    if (!tsOutput) return;
    navigator.clipboard.writeText(tsOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Developer", href: "/tools" },
        { label: "JSON to TypeScript" },
      ]}
      eyebrow="DEVELOPER TOOL · TYPE SYSTEM GENERATOR"
      title="JSON to TypeScript Interface Generator."
      italicTitleWord="Generator."
      description="Instantly convert raw API payloads and nested JSON responses into strictly typed TypeScript interfaces directly in your browser."
      processingMode="client"
      workspace={
        <div className="editorial-framed-workspace">
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
            {/* Left Input Pane */}
            <div className="flex flex-col min-w-0">
              <div className="editorial-pane-toolbar">
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[var(--text)]">
                    JSON Input Payload
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  <label htmlFor="ts-root-name" className="sr-only">
                    Root interface name
                  </label>
                  <input
                    id="ts-root-name"
                    type="text"
                    value={rootName}
                    onChange={(e) => setRootName(e.target.value)}
                    placeholder="RootInterface"
                    title="Root Interface Name"
                    className="h-9 px-3 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border)] font-mono text-[13px] text-[var(--text)] placeholder:text-[var(--text-3)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] w-36 sm:w-40"
                  />
                  <button
                    type="button"
                    onClick={() => setRootName((prev) => prev.trim() || "RootInterface")}
                    className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Generate</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-[var(--input)] p-4 sm:p-5 flex flex-col">
                <label htmlFor="json-to-ts-input" className="sr-only">
                  Raw JSON input payload
                </label>
                <textarea
                  id="json-to-ts-input"
                  rows={14}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  spellCheck={false}
                  placeholder="Paste raw JSON here..."
                  className="w-full flex-1 min-h-[320px] lg:min-h-[400px] bg-transparent font-mono text-[13px] text-[var(--text)] placeholder:text-[var(--text-3)] outline-none leading-relaxed resize-y border-0"
                />

                {error && (
                  <div
                    role="alert"
                    className="mt-3 p-3.5 rounded-xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--danger)] text-[var(--danger)] flex items-start gap-2 text-xs font-mono"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Syntax Error: {error}</span>
                  </div>
                )}
              </div>

              <div className="editorial-pane-status">
                <span className="font-mono text-xs text-[var(--text-2)]">
                  {jsonInput.split("\n").length} lines · {jsonInput.length} chars
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setJsonInput(DEFAULT_JSON)}
                    className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                  >
                    Reset sample
                  </button>
                  {jsonInput && (
                    <button
                      type="button"
                      onClick={() => setJsonInput("")}
                      className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Output Pane */}
            <div className="flex flex-col min-w-0">
              <div className="editorial-pane-toolbar">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[var(--text)]">
                    TypeScript Model Output
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copyOutput}
                  disabled={!tsOutput || Boolean(error)}
                  className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ml-auto"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Interface</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex-1 bg-[var(--input)] p-4 sm:p-5 overflow-auto min-h-[320px] lg:min-h-[400px]">
                {tsOutput && !error ? (
                  <pre className="m-0 font-mono text-[13px] text-[var(--text)] leading-relaxed whitespace-pre select-all">
                    <code>{tsOutput}</code>
                  </pre>
                ) : (
                  <div className="h-full flex items-center justify-center py-8">
                    <EmptyState
                      icon={Code2}
                      badge="TypeScript Interface Engine"
                      title={error ? "Fix JSON syntax to generate types" : "Interfaces will appear here"}
                      description={
                        error
                          ? "Correct the syntax error in the left JSON pane to compile TypeScript interfaces."
                          : "Paste a JSON payload on the left to produce strictly typed TypeScript models."
                      }
                    />
                  </div>
                )}
              </div>

              <div className="editorial-pane-status">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                  <span>
                    {error
                      ? "Waiting for valid JSON"
                      : `${interfaceCount} exported ${interfaceCount === 1 ? "definition" : "definitions"}`}
                  </span>
                </span>
                <span className="font-mono text-xs text-[var(--text-3)]">
                  Strict TypeScript AST · Local
                </span>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Automating Type Safety from REST & GraphQL Payloads"
      whyUseIntro="Writing TypeScript interfaces by hand for complex API responses is tedious and error-prone. ToolOut's JSON to TypeScript generator inspects raw JSON samples and automatically produces strict, production-ready interface definitions in milliseconds."
      whyUseFeatures={[
        {
          title: "Recursive Type Inference",
          description:
            "Nested objects are automatically split into separate, reusable child interfaces with idiomatic PascalCase naming conventions, preventing unreadable inline type declarations.",
        },
        {
          title: "Smart Array Union Types",
          description:
            "Arrays containing multiple object schemas or mixed primitive values are evaluated across all records to generate accurate union types (such as (string | number)[]).",
        },
        {
          title: "Client-Side Data Privacy",
          description:
            "Your backend database dumps, internal staging payloads, and test fixtures are processed locally in memory. Zero network payloads are dispatched to third-party endpoints.",
        },
      ]}
      idealWorkflowsTitle="Why Strong TypeScript Types Matter"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Eliminate Runtime Type Errors",
          description:
            "Strongly typing your API data ensures your IDE catches invalid property accesses during compile-time rather than causing client crashes in production.",
        },
        {
          title: "Enable Rich Autocomplete (IntelliSense)",
          description:
            "Developers working with your data models get immediate code completions and inline documentation for all API fields.",
        },
        {
          title: "Refactoring Confidence",
          description:
            "When backend API contracts evolve, updating the base interface immediately highlights every downstream component requiring updates.",
        },
      ]}
      faqs={[
        {
          question: "How does the tool infer TypeScript types from raw JSON?",
          answer:
            "The generator recursively traverses the JSON AST (Abstract Syntax Tree). Primitive values map directly to string, number, and boolean. Objects generate separate PascalCase interfaces, while arrays inspect element types to create union or tuple definitions.",
        },
        {
          question: "How are null and undefined values represented?",
          answer:
            "When a field holds a null value, the generator infers it as null or a union (e.g. string | null). In multi-element arrays where a field is missing from some records, it is marked as an optional property with a question mark (?:).",
        },
        {
          question: "Are my API response payloads sent to any external server?",
          answer:
            "No. The entire JSON parsing and TypeScript type generation process executes 100% in your local browser runtime. Sensitive API keys or user data are never uploaded to ToolOut servers.",
        },
        {
          question: "Can I convert large JSON responses with deeply nested objects?",
          answer:
            "Yes. The parser supports deeply nested object structures of arbitrary depth. Child objects are automatically decoupled into modular child interfaces with semantic naming to maintain clean codebase organization.",
        },
      ]}
      relatedToolIds={["json-formatter", "dev-utils", "diff-checker"]}
    />
  );
}
