import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/doc-to-pdf",
    "Document to 100KB / 200KB PDF (Aadhaar & Marksheet Compressor) | ToolOut",
    "Convert multiple photos of documents, Aadhaar cards, and marksheets into a single PDF strictly under 100 KB, 200 KB, or 500 KB. Scanner-quality contrast enhancement with side-by-side card layout. 100% free & client-side."
  ),
  keywords: [
    "document to 200kb pdf",
    "aadhaar card front and back in single pdf under 200kb",
    "marksheet to 100kb pdf online",
    "compress multiple images to single pdf under 200 kb",
    "govt scholarship document pdf compressor",
    "convert jpg to 200kb pdf free",
    "caste certificate marksheet pdf 100kb",
    "cyber cafe pdf scanner to 200kb",
    "combine aadhaar front back in one pdf",
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Why do government scholarship and job portals require PDFs under 200 KB?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Government portals handle millions of applications and enforce strict server storage limits. Large smartphone photos (3MB to 8MB) cause portal errors and server timeouts. A PDF compressed under 200 KB uploads instantly and complies with all state and central guidelines.",
      },
    },
    {
      "@type": "Question",
      name: "How do I put Aadhaar Card front and back on a single PDF page?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Upload both the front and back photos of your Aadhaar card, then select '2-in-1 Compact (Aadhaar Front + Back on 1 Page)'. The tool automatically scales and positions both sides neatly on a single A4 sheet.",
      },
    },
    {
      "@type": "Question",
      name: "Will my text remain readable when compressed under 100 KB or 200 KB?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! Our 'Magic Document Scan' filter removes background pixel noise and grey shadows while retaining high-contrast dark ink on text lines, ensuring all roll numbers and names remain 100% legible.",
      },
    },
  ],
};

export default function DocToPdfLayout({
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
