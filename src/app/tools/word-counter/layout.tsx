import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Word Counter & Character Counter Online | ToolOut",
  description: "Count words, characters, sentences, paragraphs, reading time, and analyze keyword density in real-time. 100% free, private in-browser text analyzer with zero server uploads.",
  keywords: [
    "word counter",
    "character counter",
    "word count online",
    "character count with spaces",
    "reading time calculator",
    "speaking time calculator",
    "keyword density analyzer",
    "text counter tool",
    "free word counter online",
    "word count tool",
    "toolout word counter"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/word-counter",
  },
  openGraph: {
    title: "Free Word Counter & Character Counter Online | ToolOut",
    description: "Instant in-browser word count, character count, reading time calculator, and keyword frequency analyzer. Private & free.",
    url: "https://toolout.online/tools/word-counter",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Word Counter & Character Counter Online | ToolOut",
    description: "Analyze words, characters, sentences, and reading time in real-time with zero server uploads.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/word-counter#software",
      "name": "ToolOut Online Word Counter & Text Studio",
      "applicationCategory": "UtilitiesApplication",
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
        "reviewCount": "940",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Calculate words, characters, reading duration, speaking time, and keyword density 100% locally in your browser."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "Word & Text Counter", "item": "https://toolout.online/tools/word-counter" }
      ]
    }
  ]
};

export default function WordCounterLayout({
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
