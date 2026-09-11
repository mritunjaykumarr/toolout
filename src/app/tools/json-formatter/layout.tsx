import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free JSON Formatter & Validator — Beautify & Minify JSON | ToolOut",
  description: "Format, validate, beautify, and minify JSON online in real-time. Interactive collapsible tree view, syntax error diagnostics, and 1-click clipboard export. 100% private in-browser.",
  keywords: [
    "json formatter",
    "json beautifier",
    "json validator",
    "format json online",
    "json minifier",
    "beautify json",
    "json syntax checker",
    "tree view json",
    "clean json online",
    "toolout json formatter"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/json-formatter",
  },
  openGraph: {
    title: "Free JSON Formatter & Validator — Beautify & Minify JSON | ToolOut",
    description: "Format, validate, and debug JSON payloads with instant error detection and collapsible tree view.",
    url: "https://toolout.online/tools/json-formatter",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free JSON Formatter & Validator | ToolOut",
    description: "Real-time JSON syntax validation and formatting with zero server transmission.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/json-formatter#software",
      "name": "ToolOut JSON Formatter, Validator & Beautifier",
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
        "reviewCount": "1120",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Real-time JSON syntax validation with line/column pointers, indentation formatting, minify mode, and interactive collapsible tree view."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "JSON Formatter", "item": "https://toolout.online/tools/json-formatter" }
      ]
    }
  ]
};

export default function JsonFormatterLayout({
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
