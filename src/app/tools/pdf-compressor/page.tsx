import PdfSuiteWorkspace from "@/components/tools/PdfSuiteWorkspace";

export default function PdfCompressorPage() {
  return (
    <PdfSuiteWorkspace
      initialTab="compress"
      breadcrumbLabel="PDF Compressor"
      eyebrow="PDF & FILES · SIZE OPTIMIZER"
      title="Compress PDF files locally."
      italicTitleWord="locally."
      description="Shrink bloated PDF scans and reports without uploading files to any server, choosing lossless stream compaction or high-ratio optimization."
    />
  );
}
