import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/word-to-pdf",
    "Free Word to PDF Converter — Convert DOCX to Clean A4 PDF | ToolOut",
    "Convert Microsoft Word (.docx) documents into formatted A4 PDFs directly in your browser without extra software or watermarks."
  ),
  keywords: [
    "word to pdf",
    "docx to pdf converter",
    "convert word document to pdf free",
    "toolout word to pdf",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/word-to-pdf#software",
      name: "ToolOut Word to PDF Converter",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All modern browsers",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description:
        "Convert Microsoft Word (.docx) files into clean A4 PDF documents entirely inside your browser.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.toolout.online" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://www.toolout.online/tools" },
        {
          "@type": "ListItem",
          position: 3,
          name: "Word to PDF",
          item: "https://www.toolout.online/tools/word-to-pdf",
        },
      ],
    },
  ],
};

export default function WordToPdfLayout({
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
