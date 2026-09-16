import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — ToolOut Platform",
  description: "Read ToolOut's Privacy Policy. 100% in-browser processing, zero file retention, and client-side data security.",
  alternates: {
    canonical: "https://toolout.online/privacy",
  },
  openGraph: {
    title: "Privacy Policy — ToolOut Platform",
    description: "ToolOut's commitment to privacy: zero server file uploads, no account tracking, and 100% in-browser processing.",
    url: "https://toolout.online/privacy",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — ToolOut Platform",
    description: "100% private, client-side tools with zero data collection.",
    images: ["https://toolout.online/og-image.png"],
  },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Privacy Policy</span>
      </div>

      <div className="space-y-8 text-sm text-zinc-300 leading-relaxed">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-zinc-300 mb-3">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>DATA PRIVACY ARCHITECTURE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
            Privacy Policy
          </h1>
          <p className="text-xs text-zinc-500 font-mono">
            Last Updated: September 2026 • Effective Immediately
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Fundamental Principle: Zero File Uploads</h2>
          <p>
            Unlike traditional file conversion and PDF editing websites, ToolOut operates on a <strong>pure client-side computing model</strong>. When you select a PDF, image, video, audio file, or document, your file is read directly by your web browser through modern HTML5 APIs (FileReader, WebAssembly, Canvas API, Web Audio API).
          </p>
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Your files never leave your computer or phone. ToolOut servers never receive, store, or transmit your document contents.</span>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Information We Do Not Collect</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
            <li>We do NOT store uploaded documents, signatures, or photos.</li>
            <li>We do NOT retain email addresses or recipient lists processed in the Bulk Mailer.</li>
            <li>We do NOT sell, license, or share user-generated content with any third party.</li>
            <li>We do NOT train AI models on your files or text inputs.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Third-Party Services &amp; Advertising</h2>
          <p>
            To keep our utility suite completely free for everyone, we display advertisements provided by <strong>Google AdSense</strong>. Google uses cookies to serve ads based on user visits to this and other websites on the Internet.
          </p>
          <p className="text-xs text-zinc-400">
            Users may opt out of personalized advertising by visiting Google's Ads Settings or <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-white underline">aboutads.info</a>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Contact &amp; Questions</h2>
          <p>
            If you have questions about our zero-upload privacy architecture or terms, contact us at <a href="mailto:support@toolout.online" className="text-white underline">support@toolout.online</a>, submit an inquiry on our <Link href="/contact" className="text-white underline">Contact Page</Link>, or reach out through <a href="https://mritify.online" target="_blank" rel="noopener noreferrer" className="text-white underline">mritify.online</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
