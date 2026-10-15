import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/age-calculator", "Govt Job Age Calculator Online (Cut-off Date & Exam Eligibility) | ToolOut", "Calculate your exact age in years, months, and days as on any recruitment cut-off date. Instant eligibility checker for SSC CGL, UPSC, Banking (IBPS), Railway, and Police exams with category age relaxation (OBC, SC/ST, PwD)."),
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
    "obc sc st age relaxation calculator"
  ]
};

export default function AgeCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
