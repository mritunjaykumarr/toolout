import PdfSuiteWorkspace from "@/components/tools/PdfSuiteWorkspace";

export default function PdfCompressorPage() {
  return (
    <PdfSuiteWorkspace
      initialTab="compress"
      guide="pdf-compressor"
      breadcrumbLabel="PDF Compressor"
      eyebrow="PDF & FILES · SIZE OPTIMIZER"
      title="Compress PDF files locally."
      italicTitleWord="locally."
      description="Shrink PDF scans and reports without uploading them. Use Smart mode to keep text selectable, or Extreme mode to make heavy scans much smaller."
    />
  );
}
