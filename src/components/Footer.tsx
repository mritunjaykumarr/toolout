import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Zap, Lock, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.08] bg-black text-zinc-400 text-sm">
      {/* Top Stats Banner */}
      <div className="border-b border-white/[0.06] py-4 px-6 bg-[#060606]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-zinc-300 font-semibold">ALL SYSTEMS OPERATIONAL</span>
            <span className="text-zinc-600 hidden sm:inline">•</span>
            <span className="text-zinc-500 hidden sm:inline">100% Client-Side Engine</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="text-zinc-400"><strong className="text-white">8</strong> Modules Active</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400"><strong className="text-white">25+</strong> Production Features</span>
            <span className="text-zinc-600">•</span>
            <span className="text-emerald-400 font-semibold">0 MB Server Telemetry</span>
          </div>
        </div>
      </div>

      {/* Main Multi-Column Footer */}
      <div className="max-w-6xl mx-auto py-14 px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand & Mission Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
              <div className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center font-bold text-xs tracking-tight transition-transform group-hover:scale-105">
                T
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-bold text-lg tracking-tight text-white group-hover:text-zinc-200 transition-colors">
                  TOOLOUT
                </span>
                <span className="text-xs text-zinc-500 font-normal">
                  .online
                </span>
              </div>
            </Link>

            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              The high-velocity, zero-upload online utility suite. Edit PDFs, compress documents, convert images, transcode media, and automate cold outreach with absolute client-side data privacy.
            </p>

            <div className="pt-2 flex flex-col gap-2 text-xs text-zinc-500 font-mono">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                <span>Zero Server File Retention</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-zinc-400" />
                <span>Sub-Second Local CPU Processing</span>
              </div>
            </div>
          </div>

          {/* Column 1: PDF & Document Suite */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-white">
              PDF &amp; Documents
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/pdf-editor" className="hover:text-white transition-colors">
                  Interactive PDF Editor
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=compress" className="hover:text-white transition-colors">
                  PDF Compressor &amp; Optimizer
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=word-to-pdf" className="hover:text-white transition-colors">
                  Word to PDF (.docx)
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=pdf-to-word" className="hover:text-white transition-colors">
                  PDF to Word (.docx)
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=merge" className="hover:text-white transition-colors">
                  Merge PDF Documents
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=split" className="hover:text-white transition-colors">
                  Split &amp; Extract Pages
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite" className="hover:text-white transition-colors font-medium text-zinc-300">
                  All-in-One PDF Suite →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Media & Graphics */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-white">
              Media &amp; Graphics
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/image-resizer" className="hover:text-white transition-colors text-white font-medium">
                  Image Compressor &amp; Resizer
                </Link>
              </li>
              <li>
                <Link href="/tools/file-converter" className="hover:text-white transition-colors">
                  Universal File Converter
                </Link>
              </li>
              <li>
                <Link href="/tools/file-converter" className="hover:text-white transition-colors">
                  Video to MP3 Extractor
                </Link>
              </li>
              <li>
                <Link href="/tools/file-converter" className="hover:text-white transition-colors">
                  JPG to PNG / WEBP
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=images-to-pdf" className="hover:text-white transition-colors">
                  Images to PDF Album
                </Link>
              </li>
              <li>
                <Link href="/tools/file-converter" className="hover:text-white transition-colors">
                  CSV to JSON Transcoder
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Engineering & Intelligence */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-white">
              Engineering &amp; Career
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/bulk-mailer" className="hover:text-white transition-colors">
                  Bulk Mail Campaigner (Gmail)
                </Link>
              </li>
              <li>
                <Link href="/tools/recruiter-matcher" className="hover:text-white transition-colors">
                  Recruiter JD Matcher (ATS)
                </Link>
              </li>
              <li>
                <Link href="/tools/domain-checker" className="hover:text-white transition-colors">
                  Domain WHOIS &amp; DNS
                </Link>
              </li>
              <li>
                <Link href="/tools/og-preview" className="hover:text-white transition-colors">
                  OpenGraph Card Studio
                </Link>
              </li>
              <li>
                <Link href="/tools/json-to-ts" className="hover:text-white transition-colors">
                  JSON to TypeScript
                </Link>
              </li>
              <li>
                <Link href="/tools/playground" className="hover:text-white transition-colors">
                  Code Prototyping Sandbox
                </Link>
              </li>
              <li>
                <Link href="/tools/dev-utils" className="hover:text-white transition-colors">
                  UUID &amp; Cryptographic Hash
                </Link>
              </li>
              <li>
                <Link href="/tools/irctc" className="hover:text-white transition-colors">
                  IRCTC Rail Status Radar
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            &copy; {new Date().getFullYear()} ToolOut Platform. Built with pure client-side privacy architecture.
          </div>

          <div className="flex flex-wrap items-center gap-6 text-zinc-400">
            <Link
              href="https://mritify.online"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <span>Mritunjay Kumar</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </Link>
            <Link
              href="https://github.com/mritunjaykumarr"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
