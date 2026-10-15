import { pageMetadata } from "@/lib/seo";
import ToolHelp from "@/components/ToolHelp";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/word-counter", "Free Word Counter & Character Counter Online | ToolOut", "Count words, characters, sentences, paragraphs, reading time, and analyze keyword density in real-time. 100% free, private in-browser text analyzer with zero server uploads."),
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
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/word-counter#software",
      "name": "ToolOut Online Word Counter & Text Studio",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Calculate words, characters, reading duration, speaking time, and keyword density 100% locally in your browser."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Word & Text Counter", "item": "https://www.toolout.online/tools/word-counter" }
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
      <ToolHelp tool="word-counter" />
    </>
  );
}
