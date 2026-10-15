import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/upi-qr-generator", "Dynamic UPI QR Code Generator with Amount — Instant & Free | ToolOut", "Create dynamic UPI QR codes with custom amount, payee name, and note. Supports Google Pay, PhonePe, Paytm, BHIM, and CRED. Download high-res PNG/SVG or printable merchant standee with 100% privacy."),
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
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/upi-qr-generator#software",
      "name": "ToolOut Dynamic UPI QR Code Studio",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "INR",
        "availability": "https://schema.org/InStock",
      },
      "description": "Generate NPCI-compliant dynamic UPI QR codes with embedded amount, transaction note, and reference ID. Works with Google Pay, PhonePe, Paytm, BHIM, and CRED."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "UPI QR Code Generator", "item": "https://www.toolout.online/tools/upi-qr-generator" }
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
