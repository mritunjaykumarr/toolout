import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free PDF Suite — Merge, Split, Compress & Convert | ToolOut";
const description =
  "Merge, split, compress, watermark, and convert Word (DOCX) to PDF or PDF to Word directly in your browser. Zero uploads, zero watermarks.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/pdf-suite", title, description),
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

const jsonLd = buildToolJsonLd({
  path: "/tools/pdf-suite",
  name: "ToolOut All-in-One PDF Suite",
  breadcrumbName: "PDF Suite",
  description,
  applicationCategory: "BusinessApplication",
  featureList: [
    "Merge and split PDFs with page range extraction",
    "Smart Stream and Extreme image-based PDF compression",
    "Client-side Word (.docx) to PDF and PDF to Word extraction",
    "Text watermark and metadata controls inside your browser",
  ],
  faqs: [
    {
      question: "Are my PDFs or Word documents uploaded to a server?",
      answer:
        "No. Every operation in ToolOut PDF Suite — merging, splitting, compressing, Word conversion, watermarking, and metadata inspection — runs entirely inside your browser using pdf-lib, PDF.js, mammoth, and docx.",
    },
    {
      question: "What is the difference between Smart Stream and Extreme PDF compression?",
      answer:
        "Smart Stream Mode strips redundant metadata and optimizes object streams without altering page visuals. Extreme Compression renders and recompresses heavy image-based pages at optimized JPEG density for maximum size reduction.",
    },
    {
      question: "Can I extract specific page ranges when splitting a PDF?",
      answer:
        "Yes. Enter individual page numbers or ranges such as 1, 3-5, 8 in the Split / Extract tab to export only those pages into a clean new PDF.",
    },
  ],
});

export default function PdfSuiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdScript data={jsonLd} />
      {children}
    </>
  );
}
