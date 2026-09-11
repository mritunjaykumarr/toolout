import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free QR Code Generator with Logo & Colors — Vector SVG & PNG | ToolOut",
  description: "Create high-resolution custom QR codes for websites, Wi-Fi networks, text, email, phone numbers, and vCards. Customize colors, add logos, and export in PNG or SVG with zero server uploads.",
  keywords: [
    "qr code generator",
    "free qr code maker",
    "qr code with logo",
    "wifi qr code generator",
    "custom qr code maker",
    "svg qr code generator",
    "color qr code generator",
    "vcard qr code",
    "free qr code online",
    "toolout qr code"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/qr-code-generator",
  },
  openGraph: {
    title: "Free QR Code Generator with Logo & Colors | ToolOut",
    description: "Generate high-resolution custom QR codes with colors and logo overlays. 100% private in-browser tool.",
    url: "https://toolout.online/tools/qr-code-generator",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free QR Code Generator | ToolOut",
    description: "Custom colors, logo upload, and SVG/PNG vector downloads with zero server tracking.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/qr-code-generator#software",
      "name": "ToolOut Free Custom QR Code Studio",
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
        "reviewCount": "1180",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Generate permanent, non-expiring QR codes with color palettes, embedded logo icons, and vector SVG downloads."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "Custom QR Code Studio", "item": "https://toolout.online/tools/qr-code-generator" }
      ]
    }
  ]
};

export default function QrCodeLayout({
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
