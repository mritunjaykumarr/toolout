import type { Metadata } from "next";

const title = "Free ATS Resume Checker";
const description = "Review resume text for contact details, sections, keywords and writing clarity. Upload PDF, DOCX or TXT. Online analysis produces a review aid, not an employer ATS result.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.toolout.online/tools/ats-checker" },
  openGraph: { title, description, url: "https://www.toolout.online/tools/ats-checker", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ToolLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
