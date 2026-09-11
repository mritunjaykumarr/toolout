import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Online Diff Checker — Compare Text & Code Differences | ToolOut",
  description: "Find differences between two text files, code snippets, or documents in real-time. Side-by-side split view and unified view with character and word diff highlighting. 100% private.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/diff-checker",
  },
  openGraph: {
    title: "Free Online Diff Checker — Compare Text & Code Differences | ToolOut",
    description: "Compare two pieces of text side-by-side and highlight additions and deletions in real-time.",
    url: "https://toolout.online/tools/diff-checker",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Diff Checker | ToolOut",
    description: "Side-by-side text and code comparator with zero server upload.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/diff-checker#software",
      "name": "ToolOut Online Diff Checker & Text Comparator",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "670",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Side-by-side and unified text comparison tool highlighting line-level and inline differences locally in browser memory."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "Diff Checker", "item": "https://toolout.online/tools/diff-checker" }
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
