import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/qr-code-generator", "Free QR Code Generator with Logo & Colors — Vector SVG & PNG | ToolOut", "Create high-resolution custom QR codes for websites, Wi-Fi networks, text, email, phone numbers, and vCards. Customize colors, add logos, and export in PNG or SVG with zero server uploads."),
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
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/qr-code-generator#software",
      "name": "ToolOut Free Custom QR Code Studio",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Generate permanent, non-expiring QR codes with color palettes, embedded logo icons, and vector SVG downloads."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Custom QR Code Studio", "item": "https://www.toolout.online/tools/qr-code-generator" }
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
