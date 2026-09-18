import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Document to 100KB / 200KB PDF (Aadhaar & Marksheet Compressor) | ToolOut",
  description:
    "Convert multiple photos of documents, Aadhaar cards, and marksheets into a single PDF strictly under 100 KB, 200 KB, or 500 KB. Scanner-quality contrast enhancement with side-by-side card layout. 100% free & client-side.",
  keywords: [
    "document to 200kb pdf",
    "aadhaar card front and back in single pdf under 200kb",
    "marksheet to 100kb pdf online",
    "compress multiple images to single pdf under 200 kb",
    "govt scholarship document pdf compressor",
    "convert jpg to 200kb pdf free",
    "caste certificate marksheet pdf 100kb",
    "cyber cafe pdf scanner to 200kb",
    "combine aadhaar front back in one pdf"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/doc-to-pdf",
  },
  openGraph: {
    title: "Document to 100KB / 200KB PDF (Aadhaar & Marksheet Compressor) | ToolOut",
    description:
      "Combine document photos into a single PDF strictly under 100KB or 200KB. CamScanner-style background cleaning & A4 page formatting. 100% private in browser.",
    url: "https://toolout.online/tools/doc-to-pdf",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Document to 100KB / 200KB PDF Converter | ToolOut",
    description: "Compress Aadhaar & marksheets into single PDF under 100KB/200KB with document filter.",
  },
};

export default function DocToPdfLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
