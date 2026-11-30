import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/ai-humanizer",
    "Free AI Text Humanizer & Writing Assistant Online | ToolOut",
    "Humanize AI-generated text into clear, natural prose. Analyze writing patterns, check PDF and DOCX documents page-by-page, and improve tone and readability."
  ),
  keywords: [
    "ai humanizer",
    "humanize ai text",
    "ai text converter",
    "natural text rewriter",
    "ai writing assistant",
    "improve ai writing",
    "free ai humanizer",
    "toolout ai humanizer",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/ai-humanizer#software",
      "name": "ToolOut AI Text Humanizer & Writing Assistant",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "Improve readability and flow of drafts into natural, engaging human-written prose with customizable writing levels.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "AI Text Humanizer", "item": "https://www.toolout.online/tools/ai-humanizer" },
      ],
    },
  ],
};

export default function AiHumanizerLayout({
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
