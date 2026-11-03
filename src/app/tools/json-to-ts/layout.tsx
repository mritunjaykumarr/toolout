import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/json-to-ts",
    "Free JSON to TypeScript Converter — Strict Type Generator | ToolOut",
    "Instantly transform nested JSON payloads into strictly-typed TypeScript interfaces. Supports deep objects, array union types, and nullable values with 1-click clipboard export."
  ),
  keywords: [
    "json to typescript",
    "convert json to ts interface",
    "json schema to typescript",
    "typescript interface generator",
    "json type generator online",
    "free json to ts",
    "toolout json to ts",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/json-to-ts#software",
      "name": "ToolOut JSON to TypeScript Interface Generator",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "Converts raw JSON API responses and objects into strongly-typed TypeScript interfaces and type definitions locally in your browser.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "JSON to TypeScript", "item": "https://www.toolout.online/tools/json-to-ts" },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How does the tool infer TypeScript types from raw JSON?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The generator recursively traverses the JSON AST (Abstract Syntax Tree). Primitive values map directly to string, number, and boolean. Objects generate separate PascalCase interfaces, while arrays inspect element types to create union or tuple definitions.",
          },
        },
        {
          "@type": "Question",
          "name": "How are null and undefined values represented?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "When a field holds a null value, the generator infers it as a union (e.g. string | null or any | null). In multi-element arrays where a field is missing from some records, it is marked as an optional property with a question mark (?:).",
          },
        },
        {
          "@type": "Question",
          "name": "Are my API response payloads sent to any external server?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. The entire JSON parsing and TypeScript type generation process executes 100% in your local browser runtime. Sensitive API keys or user data are never uploaded to ToolOut servers.",
          },
        },
        {
          "@type": "Question",
          "name": "Can I convert large JSON responses with deeply nested objects?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. The parser supports deeply nested object structures of arbitrary depth. Child objects are automatically decoupled into modular child interfaces with semantic naming to maintain clean codebase organization.",
          },
        },
      ],
    },
  ],
};

export default function JsonToTsLayout({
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
      <section className="safe-container py-12 text-zinc-300" aria-label="JSON to TypeScript Guide and Documentation">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Automating Type Safety from REST &amp; GraphQL Payloads</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Writing TypeScript interfaces by hand for complex API responses is tedious and error-prone. ToolOut&apos;s JSON to TypeScript generator inspects raw JSON samples and automatically produces strict, production-ready interface definitions in milliseconds.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Recursive Type Inference</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Nested objects are automatically split into separate, reusable child interfaces with idiomatic PascalCase naming conventions, preventing unreadable inline type declarations.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Smart Array Union Types</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Arrays containing multiple object schemas or mixed primitive values are evaluated across all records to generate accurate union types (such as <code className="text-zinc-300">(string | number)[]</code>).
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Client-Side Data Privacy</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Your backend database dumps, internal staging payloads, and test fixtures are processed locally in memory. Zero network payloads are dispatched to third-party endpoints.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-[#111113] p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Why Strong TypeScript Types Matter</h3>
            <ul className="list-disc pl-5 space-y-2 text-xs leading-5 text-zinc-400">
              <li><strong>Eliminate Runtime <code className="text-zinc-300">undefined is not a function</code> errors:</strong> Strongly typing your API data ensures your IDE catches invalid property accesses during compile-time rather than causing client crashes in production.</li>
              <li><strong>Enable Rich Autocomplete (IntelliSense):</strong> Developers working with your data models get immediate code completions and inline documentation for all API fields.</li>
              <li><strong>Refactoring Confidence:</strong> When backend API contracts evolve, updating the base interface immediately highlights every downstream component requiring updates.</li>
            </ul>
          </div>

          <div className="border-t border-zinc-800 pt-8">
            <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">How does the tool infer TypeScript types from raw JSON?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  The generator recursively traverses the JSON AST (Abstract Syntax Tree). Primitive values map directly to string, number, and boolean. Objects generate separate PascalCase interfaces, while arrays inspect element types to create union or tuple definitions.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">How are null and undefined values represented?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  When a field holds a null value, the generator infers it as a union (e.g. <code className="text-zinc-300">string | null</code>). In multi-element arrays where a field is missing from some records, it is marked as an optional property with a question mark (<code className="text-zinc-300">?:</code>).
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Are my API response payloads sent to any external server?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  No. The entire JSON parsing and TypeScript type generation process executes 100% in your local browser runtime. Sensitive API keys or user data are never uploaded to ToolOut servers.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Can I convert large JSON responses with deeply nested objects?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Yes. The parser supports deeply nested object structures of arbitrary depth. Child objects are automatically decoupled into modular child interfaces with semantic naming to maintain clean codebase organization.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
            <span>Related developer workspaces:</span>
            <div className="flex gap-4">
              <Link href="/tools/json-formatter" className="underline hover:text-white">JSON Formatter</Link>
              <Link href="/tools/dev-utils" className="underline hover:text-white">Developer Utilities</Link>
              <Link href="/tools/diff-checker" className="underline hover:text-white">Diff Checker</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
