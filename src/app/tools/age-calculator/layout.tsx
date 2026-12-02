import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Govt Job Age Calculator (SSC, UPSC & OBC/SC/ST) | ToolOut";
const description =
  "Calculate exact age in years, months & days as on cut-off dates and verify SSC CGL, UPSC, IBPS, Railway & Police eligibility with category relaxation.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/age-calculator", title, description),
  keywords: [
    "age calculator",
    "govt job age calculator online",
    "calculate age as on date",
    "ssc age calculator 2026",
    "upsc age calculator with category relaxation",
    "age eligibility checker online",
    "exact age calculator years months days",
    "ibps bank po age calculator",
    "police constable age eligibility calculator",
    "obc sc st age relaxation calculator",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/age-calculator",
  name: "ToolOut Govt Job Age & Eligibility Calculator",
  breadcrumbName: "Govt Job Age Calculator",
  description,
  applicationCategory: "UtilitiesApplication",
  featureList: [
    "Exact years, months, days, weeks, and hours calculation",
    "Pre-loaded SSC, UPSC, IBPS, Railway RRB, NDA, and Police presets",
    "Automatic General/EWS, OBC (+3y), SC/ST (+5y), and PwD (+10y) relaxation",
  ],
  faqs: [
    {
      question: "What is an 'Age As On' date in government recruitment exams?",
      answer:
        "The 'Age As On' date is the reference cut-off date decided by the exam commission (e.g., 1st August or 1st January of the exam year). Your age on that exact day determines whether you qualify under the minimum and maximum age criteria.",
    },
    {
      question: "How does category age relaxation work?",
      answer:
        "According to central government recruitment norms: OBC candidates receive a 3-year relaxation above the general upper age limit; SC/ST candidates receive a 5-year relaxation; and PwD (Persons with Disabilities) receive a 10-year relaxation.",
    },
    {
      question: "Which certificate is used as proof of date of birth?",
      answer:
        "Government recruitment portals and document verification committees exclusively accept the Date of Birth mentioned on your 10th Class (Matriculation/Secondary School Examination) certificate or marksheet.",
    },
  ],
});

export default function AgeCalculatorLayout({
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
