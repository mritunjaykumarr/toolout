import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Zap, Lock, Cpu, Globe, Heart } from "lucide-react";

export const metadata: Metadata = {
  title: "About ToolOut — Fast, Private Online Tools Platform",
  description: "Learn about ToolOut's mission: providing 100% free, client-side, zero-upload online productivity and developer utilities.",
  alternates: {
    canonical: "https://toolout.online/about",
  },
  openGraph: {
    title: "About ToolOut — Private Client-Side Tools Platform",
    description: "Learn about ToolOut's mission: providing 100% free, client-side, zero-upload online productivity and developer utilities.",
    url: "https://toolout.online/about",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About ToolOut — Private Online Tools Platform",
    description: "100% free, private online tools with zero server data retention.",
    images: ["https://toolout.online/og-image.png"],
  },
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">About</span>
      </div>

      <div className="space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-zinc-300 mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>MISSION &amp; ARCHITECTURE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-4">
            About ToolOut
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed">
            ToolOut was built to solve a critical issue in modern online utility websites: <strong>unnecessary data uploads</strong>. Every day, millions of people upload confidential legal agreements, scanned contracts, sensitive personal photos, and proprietary code to unknown cloud servers simply to merge pages, compress an image, or convert a file.
          </p>
        </div>

        {/* 3 Core Architecture Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
          <div className="p-6 rounded-2xl bg-[#0d0d0f] border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">0% Server Uploads</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Files are processed entirely in your web browser utilizing WebAssembly and client-side JavaScript APIs. Your documents never touch external servers or storage buckets.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0d0d0f] border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Sub-Second Execution</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Without network latency or upload bottlenecks, operations compile instantaneously directly on your local device CPU.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0d0d0f] border border-white/10 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">100% Free &amp; Open</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              No subscriptions, hidden credit card prompts, artificial document quotas, or annoying watermarks stamped onto your exported work.
            </p>
          </div>
        </div>

        {/* Creator & Story */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#121216] via-[#0d0d0f] to-black border border-white/15 space-y-4">
          <h2 className="text-xl font-bold text-white">Behind The Platform</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            ToolOut is architected by <a href="https://mritify.online" target="_blank" rel="noopener noreferrer" className="text-white underline font-semibold hover:text-zinc-200">Mritunjay Kumar</a>, a Full-Stack Engineer and AI Solutions Developer dedicated to building high-performance, private, client-first web tools.
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs font-mono">
            <Link
              href="/"
              className="btn-solid"
            >
              Explore All Online Tools
            </Link>
            <Link
              href="/contact"
              className="btn-ghost text-white"
            >
              Contact &amp; Partnerships
            </Link>
            <a
              href="https://github.com/mritunjaykumarr"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              View GitHub Profile
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
