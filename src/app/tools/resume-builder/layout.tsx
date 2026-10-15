import type { Metadata } from "next";

const title = "Free Resume Builder with PDF Export";
const description = "Build and edit a single-column resume in your browser, save a local draft and export PDF. Optional AI writing and resume review use online processing.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.toolout.online/tools/resume-builder" },
  openGraph: { title, description, url: "https://www.toolout.online/tools/resume-builder", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ToolLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
