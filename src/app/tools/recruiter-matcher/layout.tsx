import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Recruiter JD Matcher & ATS Resume Scorecard | ToolOut",
  description: "Evaluate job descriptions against required engineering competencies. Calculate instant ATS percentage match scores, identify missing keywords, and generate high-converting outreach pitches.",
  keywords: [
    "ats resume checker",
    "job description matcher",
    "recruiter jd analyzer",
    "ats score calculator free",
    "resume keyword scanner",
    "cold pitch generator",
    "toolout recruiter matcher"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/recruiter-matcher",
  },
  openGraph: {
    title: "Free Recruiter JD Matcher & ATS Resume Scorecard | ToolOut",
    description: "Reverse engineer job descriptions against your tech stack. Instant ATS score calculation and custom pitch generation.",
    url: "https://toolout.online/tools/recruiter-matcher",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Recruiter JD Matcher & ATS Scorecard | ToolOut",
    description: "Scan tech job descriptions for critical keywords and generate personalized recruiter pitches.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function RecruiterMatcherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
