import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service — ToolOut Platform",
  description: "Terms of service and usage guidelines for the ToolOut online utility suite.",
  alternates: {
    canonical: "https://toolout.online/terms",
  },
  openGraph: {
    title: "Terms of Service — ToolOut Platform",
    description: "Terms of service and usage guidelines for the ToolOut online utility suite.",
    url: "https://toolout.online/terms",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service — ToolOut Platform",
    description: "Terms of service and usage guidelines for ToolOut.",
    images: ["https://toolout.online/og-image.png"],
  },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Terms of Service</span>
      </div>

      <div className="space-y-8 text-sm text-zinc-300 leading-relaxed">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-zinc-300 mb-3">
            <FileText className="w-3.5 h-3.5 text-zinc-300" />
            <span>TERMS &amp; CONDITIONS</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
            Terms of Service
          </h1>
          <p className="text-xs text-zinc-500 font-mono">
            Last Updated: September 2026
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing or using ToolOut (accessible via <a href="https://toolout.online" className="text-white underline">toolout.online</a>), you agree to be bound by these Terms of Service. If you do not agree to all terms, you must discontinue using our services immediately.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">2. Free &amp; Open Access License</h2>
          <p>
            ToolOut grants you a personal, worldwide, non-exclusive, non-assignable license to use the tools provided on this website for both personal and commercial purposes. You maintain 100% ownership over all files, documents, and data you process.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">3. Client-Side Processing &amp; Disclaimer</h2>
          <p>
            ToolOut's utilities run on your client machine using modern browser engines. While we test rigorously for file fidelity and compliance, ToolOut is provided "as is" and "as available" without warranties of any kind. You are responsible for maintaining backups of your source files.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">4. Acceptable Use</h2>
          <p>
            You agree not to use ToolOut to process or distribute harmful software, malicious payloads, or unlawful materials. Misuse of APIs or deliberate denial-of-service attempts will result in immediate termination of access.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-white">5. Inquiries &amp; Notices</h2>
          <p>
            For legal notices, terms clarification, or DMCA communications, please submit an inquiry via our <Link href="/contact" className="text-white underline">Contact Us page</Link> or email <a href="mailto:support@toolout.online" className="text-white underline">support@toolout.online</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
