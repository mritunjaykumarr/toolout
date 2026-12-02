import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Document to 100KB / 200KB PDF Compressor | ToolOut";
const description =
  "Merge Aadhaar front/back, marksheets & certificates into one PDF under 100 KB, 200 KB, or 500 KB with crisp scan contrast. 100% private in browser.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/doc-to-pdf", title, description),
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

const jsonLd = buildToolJsonLd({
  path: "/tools/doc-to-pdf",
  name: "ToolOut Document to 100KB / 200KB PDF Compressor",
  breadcrumbName: "Document to 100KB / 200KB PDF",
  description,
  applicationCategory: "UtilitiesApplication",
  featureList: [
    "Exact target file caps under 100 KB, 200 KB, and 500 KB",
    "2-in-1 Aadhaar front and back single A4 page layout",
    "Document scan contrast enhancement in browser",
    "100% client-side PDF assembly with zero server uploads",
  ],
  faqs: [
    {
      question: "Why do government scholarship and job portals require PDFs under 200 KB?",
      answer:
        "Government portals handle millions of applications and enforce strict server storage limits. Large smartphone photos (3MB to 8MB) cause portal errors and server timeouts. A PDF compressed under 200 KB uploads instantly and complies with all state and central guidelines.",
    },
    {
      question: "How do I put Aadhaar Card front and back on a single PDF page?",
      answer:
        "Upload both the front and back photos of your Aadhaar card, then select '2-in-1 Compact (Aadhaar Front + Back on 1 Page)'. The tool automatically scales and positions both sides neatly on a single A4 sheet.",
    },
    {
      question: "Will my text remain readable when compressed under 100 KB or 200 KB?",
      answer:
        "Yes! Our 'Magic Document Scan' filter removes background pixel noise and grey shadows while retaining high-contrast dark ink on text lines, ensuring all roll numbers and names remain 100% legible.",
    },
  ],
});

export default function DocToPdfLayout({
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
