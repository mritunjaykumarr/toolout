import PdfSuiteWorkspace from "@/components/tools/PdfSuiteWorkspace";

export default function PdfToWordPage() {
  return (
    <PdfSuiteWorkspace
      initialTab="pdf-to-word"
      guide="pdf-to-word"
      breadcrumbLabel="PDF to Word"
      eyebrow="PDF & FILES · TEXT EXTRACTION"
      title="Extract PDF to editable Word."
      italicTitleWord="editable Word."
      description="Convert PDF documents into structured, editable Microsoft Word (.docx) files locally in your browser for quick revisions."
    />
  );
}
