import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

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
    </>
  );
}
