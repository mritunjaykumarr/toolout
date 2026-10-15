import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/case-converter", "Free Case Converter Online — Uppercase, Lowercase, Title Case | ToolOut", "Instantly transform text into UPPERCASE, lowercase, Title Case, Sentence case, camelCase, kebab-case, snake_case, and PascalCase. 100% free with 1-click clipboard copy."),
  keywords: [
    "case converter",
    "uppercase to lowercase",
    "title case converter",
    "camelcase converter",
    "kebab case converter",
    "snake case converter",
    "capitalize text online",
    "sentence case online",
    "convert text case",
    "change text case",
    "toolout case converter"
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/case-converter#software",
      "name": "ToolOut Case Converter & Code Casing Formatter",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Convert text into UPPERCASE, lowercase, Title Case, Sentence case, camelCase, kebab-case, and snake_case instantly."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Case Converter", "item": "https://www.toolout.online/tools/case-converter" }
      ]
    }
  ]
};

export default function CaseConverterLayout({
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
