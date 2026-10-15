import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/doc-to-pdf", "Document to 100KB / 200KB PDF (Aadhaar & Marksheet Compressor) | ToolOut", "Convert multiple photos of documents, Aadhaar cards, and marksheets into a single PDF strictly under 100 KB, 200 KB, or 500 KB. Scanner-quality contrast enhancement with side-by-side card layout. 100% free & client-side."),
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
  ]
};

export default function DocToPdfLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
