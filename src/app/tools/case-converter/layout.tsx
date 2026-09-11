import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Case Converter Online — Uppercase, Lowercase, Title Case | ToolOut",
  description: "Instantly transform text into UPPERCASE, lowercase, Title Case, Sentence case, camelCase, kebab-case, snake_case, and PascalCase. 100% free with 1-click clipboard copy.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/case-converter",
  },
  openGraph: {
    title: "Free Case Converter Online | ToolOut",
    description: "Switch text case between Sentence case, UPPERCASE, lowercase, Title Case, camelCase, and kebab-case instantly.",
    url: "https://toolout.online/tools/case-converter",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Case Converter Online | ToolOut",
    description: "Transform between all major programming and typography cases online.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/case-converter#software",
      "name": "ToolOut Case Converter & Code Casing Formatter",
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
        "reviewCount": "590",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Convert text into UPPERCASE, lowercase, Title Case, Sentence case, camelCase, kebab-case, and snake_case instantly."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "Case Converter", "item": "https://toolout.online/tools/case-converter" }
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
