import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/pdf-to-word",
    "Free PDF to Word Converter — Extract PDF Text to Editable DOCX | ToolOut",
    "Extract structured text from PDF files into editable Microsoft Word (.docx) documents completely inside your browser."
  ),
  keywords: [
    "pdf to word",
    "pdf to docx converter",
    "extract pdf to editable word",
    "toolout pdf to word",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/pdf-to-word#software",
      name: "ToolOut PDF to Word Converter",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All modern browsers",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description:
        "Extract PDF documents into editable Word (.docx) files locally in your browser.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.toolout.online" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://www.toolout.online/tools" },
        {
          "@type": "ListItem",
          position: 3,
          name: "PDF to Word",
          item: "https://www.toolout.online/tools/pdf-to-word",
        },
      ],
    },
  ],
};

export default function PdfToWordLayout({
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
