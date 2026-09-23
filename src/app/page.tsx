import { Suspense } from "react";
import type { Metadata } from "next";
import HomeDirectory from "@/components/HomeDirectory";

export const metadata: Metadata = {
  title: { absolute: "ToolOut — Free Online PDF, Image, Resume & Developer Tools" },
  description: "Find 30 free online tools for PDFs, images, resumes, text, and code. Try a live demo, save favorites, and finish everyday tasks in your browser.",
  alternates: { canonical: "https://toolout.online" },
};

export default function HomePage() {
  return <Suspense fallback={<div className="safe-container py-16"><h1>Free online tools for everyday tasks</h1><p>Loading your toolbox…</p></div>}><HomeDirectory /></Suspense>;
}
