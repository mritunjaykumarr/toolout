import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Govt Job Age Calculator Online (Cut-off Date & Exam Eligibility) | ToolOut",
  description:
    "Calculate your exact age in years, months, and days as on any recruitment cut-off date. Instant eligibility checker for SSC CGL, UPSC, Banking (IBPS), Railway, and Police exams with category age relaxation (OBC, SC/ST, PwD).",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/age-calculator",
  },
  openGraph: {
    title: "Govt Job Age Calculator (Cut-off Date & Exam Eligibility) | ToolOut",
    description:
      "Check your exact age as on any exam cut-off date. Includes instant eligibility checker with OBC, SC/ST, and PwD age relaxation for SSC, UPSC, and Banking exams.",
    url: "https://toolout.online/tools/age-calculator",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Govt Job Age Calculator Online | ToolOut",
    description: "Calculate exact age as on exam cut-off dates. Verify SSC, UPSC, IBPS eligibility.",
  },
};

export default function AgeCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
