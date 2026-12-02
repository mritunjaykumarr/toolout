import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free Resume & Job Description Matcher | ToolOut";
const description =
  "Compare your resume against any job description locally in your browser. Spot missing technical skills, review metrics coverage, and improve alignment.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/recruiter-matcher", title, description),
  keywords: [
    "ats resume checker",
    "job description matcher",
    "recruiter jd analyzer",
    "ats score calculator free",
    "resume keyword scanner",
    "cold pitch generator",
    "toolout recruiter matcher",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/recruiter-matcher",
  name: "ToolOut Resume & Job Description Matcher",
  breadcrumbName: "Resume Matcher",
  description,
  applicationCategory: "BusinessApplication",
  featureList: [
    "Local PDF, DOCX, and TXT parsing with zero server uploads",
    "Keyword and technical stack gap comparison against job descriptions",
    "Quantified impact detection and draft outreach summary",
  ],
  faqs: [
    {
      question: "Does the Resume Matcher upload my resume to a server?",
      answer:
        "No. PDF, DOCX, and TXT extraction plus all keyword matching, metric detection, and pitch generation run 100% locally in your web browser.",
    },
    {
      question: "How is the compatibility percentage calculated?",
      answer:
        "The scorecard identifies demanded technical and product skills inside the target job description, checks how many appear in your resume, and factors in quantified impact metrics (percentages, dollar impact, scale) and overall length.",
    },
    {
      question: "Should I add every missing keyword to my resume?",
      answer:
        'Only add keywords and technologies you actually have experience with and can defend in technical interviews. Use missing keyword tags to spot terminology mismatches (for example, writing "Postgres" vs "PostgreSQL").',
    },
  ],
});

export default function RecruiterMatcherLayout({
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
