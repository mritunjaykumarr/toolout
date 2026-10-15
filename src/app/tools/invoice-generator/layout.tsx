import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/invoice-generator", "Free Invoice Generator — Create & Download PDF Invoices | ToolOut", "Create professional, branded invoices and receipts in seconds. Itemized billing, tax calculation, multi-currency support, and instant vector PDF download. 100% free with zero watermarks."),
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
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/invoice-generator#software",
      "name": "ToolOut Free Invoice & Receipt Generator",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Create professional itemized invoices and download vector PDF bills with zero watermarks and zero account registration."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Invoice Generator", "item": "https://www.toolout.online/tools/invoice-generator" }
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
