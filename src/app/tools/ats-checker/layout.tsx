import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free ATS Resume Checker & Keyword Reviewer | ToolOut";
const description =
  "Audit PDF, DOCX, or TXT resumes in your browser for contact details, sections, XYZ metrics, and optional AI job-description keyword feedback.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/ats-checker", title, description),
  keywords: [
    "ats resume checker",
    "free resume scanner",
    "resume keyword checker",
    "ats score review",
    "pdf resume parser",
    "toolout ats checker",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/ats-checker",
  name: "ToolOut AI ATS Resume Checker",
  breadcrumbName: "ATS Resume Checker",
  description,
  applicationCategory: "BusinessApplication",
  featureList: [
    "Local PDF, DOCX, and TXT text extraction in browser",
    "Section structure, contact details, and Google XYZ metric review",
    "Optional job description keyword gap comparison",
  ],
  faqs: [
    {
      question: "What does the ATS review score mean?",
      answer:
        "The score is ToolOut's review aid for contact details, resume sections, keywords, action verbs, and measurable examples. It is not a result from an employer's applicant tracking system, an independently validated accuracy measure, or a prediction of an interview. Extraction can lose columns and formatting, so inspect the original document yourself.",
    },
    {
      question: "How should I act on missing keywords and bullet suggestions?",
      answer:
        'A missing keyword does not mean you should add an unfamiliar skill—include only experience you can explain and substantiate. For a bullet such as "Maintained the reporting dashboard," describe what you changed and the actual result using numbers only where you have evidence.',
    },
    {
      question: "Where does my resume text go during a scan?",
      answer:
        "File text is extracted in your browser. Running a scan sends the extracted resume text and optional job description to ToolOut's server; AI analysis may also send that text to OpenRouter and its model provider. Remove details you do not want to share before scanning.",
    },
  ],
});

export default function AtsCheckerLayout({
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
