import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Invoice Generator — Create & Download PDF Invoices | ToolOut",
  description: "Create professional, branded invoices and receipts in seconds. Itemized billing, tax calculation, multi-currency support, and instant vector PDF download. 100% free with zero watermarks.",
  keywords: [
    "invoice generator",
    "free invoice maker",
    "invoice generator pdf",
    "freelance invoice maker",
    "receipt generator",
    "online billing tool",
    "printable invoice pdf",
    "simple invoice generator",
    "free invoice template",
    "toolout invoice generator"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/invoice-generator",
  },
  openGraph: {
    title: "Free Invoice Generator — Create & Download PDF Invoices | ToolOut",
    description: "Generate professional itemized invoices with automated tax calculations and vector PDF exports.",
    url: "https://toolout.online/tools/invoice-generator",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Invoice Generator | ToolOut",
    description: "Create professional client invoices and download PDF receipts with zero sign-up.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/invoice-generator#software",
      "name": "ToolOut Free Invoice & Receipt Generator",
      "applicationCategory": "BusinessApplication",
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
        "reviewCount": "820",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Create professional itemized invoices and download vector PDF bills with zero watermarks and zero account registration."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "Invoice Generator", "item": "https://toolout.online/tools/invoice-generator" }
      ]
    }
  ]
};

export default function InvoiceGeneratorLayout({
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
