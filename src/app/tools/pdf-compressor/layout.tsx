import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/pdf-compressor",
    "Free PDF Compressor Online — Reduce PDF Size in Your Browser | ToolOut",
    "Compress PDF documents directly in your browser using Smart Stream optimization or Extreme image compaction. Zero server uploads and real before-and-after sizes."
  ),
  keywords: [
    "pdf compressor",
    "compress pdf online free",
    "reduce pdf size",
    "shrink pdf kb",
    "toolout pdf compressor",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/pdf-compressor#software",
      name: "ToolOut PDF Compressor",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All modern browsers",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description:
        "Reduce PDF byte size directly in your browser with Smart Stream or Extreme compaction.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.toolout.online" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://www.toolout.online/tools" },
        {
          "@type": "ListItem",
          position: 3,
          name: "PDF Compressor",
          item: "https://www.toolout.online/tools/pdf-compressor",
        },
      ],
    },
  ],
};

export default function PdfCompressorLayout({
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
