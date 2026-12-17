import PdfSuiteWorkspace from "@/components/tools/PdfSuiteWorkspace";

export default function WordToPdfPage() {
  return (
    <PdfSuiteWorkspace
      initialTab="word-to-pdf"
      guide="word-to-pdf"
      breadcrumbLabel="Word to PDF"
      eyebrow="PDF & FILES · DOCX CONVERTER"
      title="Convert Word to clean PDF."
      italicTitleWord="clean PDF."
      description="Turn Microsoft Word (.docx) documents into print-ready A4 PDF files completely in your browser with zero watermarks or uploads."
    />
  );
}
