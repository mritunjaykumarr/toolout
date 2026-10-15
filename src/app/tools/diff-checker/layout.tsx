import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/diff-checker", "Free Online Diff Checker — Compare Text & Code Differences | ToolOut", "Find differences between two text files, code snippets, or documents in real-time. Side-by-side split view and unified view with character and word diff highlighting. 100% private."),
  keywords: [
    "diff checker",
    "text compare",
    "compare text online",
    "code diff checker",
    "online diff tool",
    "diff comparison online",
    "find differences in text",
    "side by side text diff",
    "toolout diff checker"
  ]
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
      "description": "Side-by-side and unified text comparison tool highlighting line-level and inline differences locally in browser memory."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Diff Checker", "item": "https://www.toolout.online/tools/diff-checker" }
      ]
    }
  ]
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
    </>
  );
}
