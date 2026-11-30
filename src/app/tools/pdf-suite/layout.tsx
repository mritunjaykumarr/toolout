import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/pdf-suite",
    "Free PDF Suite — Word to PDF, PDF to Word, Compress, Merge & Split | ToolOut",
    "Complete free PDF toolbox. Convert Microsoft Word (.docx) to PDF, extract PDF to Word (.docx), compress PDF size by up to 70%, merge multiple PDF files, and split pages. 100% private in-browser."
  ),
  keywords: [
    "word to pdf converter",
    "docx to pdf",
    "pdf to word converter",
    "pdf to docx",
    "pdf compressor",
    "compress pdf online",
    "reduce pdf size",
    "merge pdf free",
    "split pdf online",
    "ilovepdf alternative free",
    "smallpdf alternative",
    "toolout pdf suite",
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Are my PDFs or Word documents uploaded to a server?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Every operation in ToolOut PDF Suite — merging, splitting, compressing, Word conversion, watermarking, and metadata inspection — runs entirely inside your browser using pdf-lib, PDF.js, mammoth, and docx.",
      },
    },
    {
      "@type": "Question",
      name: "What is the difference between Smart Stream and Extreme PDF compression?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Smart Stream Mode strips redundant metadata and optimizes object streams without altering page visuals. Extreme Compression renders and recompresses heavy image-based pages at optimized JPEG density for maximum size reduction.",
      },
    },
    {
      "@type": "Question",
      name: "Can I extract specific page ranges when splitting a PDF?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Enter individual page numbers or ranges such as 1, 3-5, 8 in the Split / Extract tab to export only those pages into a clean new PDF.",
      },
    },
  ],
};

export default function PdfSuiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
