import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/recruiter-matcher", "Free Recruiter JD Matcher & ATS Resume Scorecard | ToolOut", "Evaluate job descriptions against required engineering competencies. Calculate instant ATS percentage match scores, identify missing keywords, and generate high-converting outreach pitches."),
  keywords: [
    "ats resume checker",
    "job description matcher",
    "recruiter jd analyzer",
    "ats score calculator free",
    "resume keyword scanner",
    "cold pitch generator",
    "toolout recruiter matcher"
  ]
};

export default function RecruiterMatcherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
