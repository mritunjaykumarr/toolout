import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/pdf-suite", "Free PDF Suite — Word to PDF, PDF to Word, Compress, Merge & Split | ToolOut", "Complete free PDF toolbox. Convert Microsoft Word (.docx) to PDF, extract PDF to Word (.docx), compress PDF size by up to 70%, merge multiple PDF files, and split pages. 100% private in-browser."),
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
    "toolout pdf suite"
  ]
};

export default function PdfSuiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
