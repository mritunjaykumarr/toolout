import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import HomeDirectory from "@/components/HomeDirectory";

export const metadata: Metadata = pageMetadata("/", "ToolOut - Free Online PDF, Image, Resume & Developer Tools", "Find free online tools for PDFs, images, resumes, text, and code. Save favorites and finish everyday tasks in your browser.");

export default function HomePage() {
  return <HomeDirectory />;
}
