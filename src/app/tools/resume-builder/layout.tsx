import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free ATS Resume Builder with Clean PDF Export | ToolOut";
const description =
  "Build a clean single-column resume in your browser with local draft autosave, JSON backup, optional AI bullet suggestions, and PDF export.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/resume-builder", title, description),
  keywords: [
    "ats resume builder",
    "free resume maker online",
    "single column resume pdf",
    "software engineer resume builder",
    "resume builder no watermark",
    "toolout resume builder",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/resume-builder",
  name: "ToolOut ATS Resume Builder",
  breadcrumbName: "ATS Resume Builder",
  description,
  applicationCategory: "BusinessApplication",
  featureList: [
    "Single-column ATS-friendly resume editor with live preview",
    "Local browser draft storage and JSON backup export",
    "Clean PDF download and optional online AI bullet suggestions",
  ],
  faqs: [
    {
      question: "How is my resume draft saved across sessions?",
      answer:
        'Your draft is saved locally in your browser. Download a JSON backup from "More Actions" to keep an editable copy when changing devices or clearing browser data. The PDF is your shareable document; the backup is for reopening the editable draft.',
    },
    {
      question: "How does the optional AI assistance work?",
      answer:
        "AI actions and the resume scan send relevant resume fields to ToolOut's server and may send them to OpenRouter and its model provider. Review generated text before using it, keep only skills you possess, and replace suggested placeholders with verified facts.",
    },
    {
      question: "What does the live ATS score and deep scan mean?",
      answer:
        "The checklist and online score are editing aids. ToolOut has not validated a parser pass rate with Workday, Greenhouse, Taleo, or Lever. Employers have different requirements; a score does not predict selection.",
    },
  ],
});

export default function ResumeBuilderLayout({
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
