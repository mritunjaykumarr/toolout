import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free Biodata Maker Online (Marriage & Job PDF) | ToolOut";
const description =
  "Create respectful 1-page A4 marriage (shaadi) and job biodatas with photo in traditional or modern styles and export cleanly as PDF in your browser.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/biodata-maker", title, description),
  keywords: [
    "biodata maker",
    "marriage biodata maker online free",
    "free matrimonial biodata format download",
    "shaadi biodata maker with photo",
    "job biodata maker online",
    "hindu marriage biodata format",
    "muslim matrimonial biodata maker",
    "biodata format in english pdf",
    "biodata maker for cyber cafe",
    "simple job biodata maker free",
    "1 page biodata pdf download",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/biodata-maker",
  name: "ToolOut Marriage & Job Biodata Maker",
  breadcrumbName: "Biodata Maker",
  description,
  applicationCategory: "UtilitiesApplication",
  featureList: [
    "Marriage and job biodata templates with optional photo upload",
    "Single-page A4 print and PDF export formatting",
    "100% browser-based with zero data stored on external servers",
  ],
  faqs: [
    {
      question: "What is included in a traditional Indian marriage biodata?",
      answer:
        "A standard marriage biodata typically includes: (1) Personal Details (DOB, Height, Complexion), (2) Astrology/Birth details (Time/Place of birth, Gotra, Manglik status), (3) Education and Employment details, (4) Family Background (Parents' occupations and siblings), and (5) Contact information.",
    },
    {
      question: "Can I save the biodata as a PDF?",
      answer:
        "Yes! Simply click 'Print / Save A4 PDF' and select 'Save as PDF' in the print dialog. The document is pre-styled to fit strictly on one single A4 page.",
    },
    {
      question: "Is my personal biodata information safe?",
      answer:
        "Yes, 100%. ToolOut does not store, log, or send your biodata or photos to any database. Everything stays inside your web browser.",
    },
  ],
});

export default function BiodataMakerLayout({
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
