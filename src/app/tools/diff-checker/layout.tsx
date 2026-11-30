import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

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
    </>
  );
}
