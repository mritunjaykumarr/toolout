import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dynamic UPI QR Code Generator with Amount — Instant & Free | ToolOut",
  description: "Create dynamic UPI QR codes with custom amount, payee name, and note. Supports Google Pay, PhonePe, Paytm, BHIM, and CRED. Download high-res PNG/SVG or printable merchant standee with 100% privacy.",
  keywords: [
    "upi qr code generator",
    "dynamic upi qr code",
    "upi qr generator with amount",
    "google pay qr code generator",
    "phonepe qr code maker",
    "paytm upi qr generator",
    "bhim upi qr maker",
    "upi payment link generator",
    "printable upi standee",
    "free upi qr code",
    "toolout upi"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/upi-qr-generator",
  },
  openGraph: {
    title: "Dynamic UPI QR Code Generator with Amount | ToolOut",
    description: "Generate instant scannable UPI QR codes with custom amounts for GPay, PhonePe, Paytm, and BHIM. 100% free and in-browser.",
    url: "https://toolout.online/tools/upi-qr-generator",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dynamic UPI QR Code Generator | ToolOut",
    description: "Create scannable UPI QR codes with pre-filled amounts and payee notes. Zero fees, zero server tracking.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/upi-qr-generator#software",
      "name": "ToolOut Dynamic UPI QR Code Studio",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "INR",
        "availability": "https://schema.org/InStock",
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "1450",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Generate NPCI-compliant dynamic UPI QR codes with embedded amount, transaction note, and reference ID. Works with Google Pay, PhonePe, Paytm, BHIM, and CRED."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "UPI QR Code Generator", "item": "https://toolout.online/tools/upi-qr-generator" }
      ]
    }
  ]
};

export default function UpiQrLayout({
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
