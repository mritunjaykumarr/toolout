import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Zap, Lock, Sparkles, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.08] bg-[#070708] text-zinc-400 text-sm">
      {/* Top Status & Telemetry Banner */}
      <div className="border-b border-white/[0.06] py-3.5 px-4 sm:px-6 bg-[#040405]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-zinc-200 font-semibold">ALL ENGINES ONLINE</span>
            <span className="text-zinc-600 hidden sm:inline">•</span>
            <span className="text-zinc-500 hidden sm:inline">100% Client-Side Computing</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="text-zinc-400"><strong className="text-white">12</strong> Specialized Suites</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400"><strong className="text-white">25+</strong> Tools</span>
            <span className="text-zinc-600">•</span>
            <span className="text-emerald-400 font-semibold">Zero Server Storage</span>
          </div>
        </div>
      </div>

      {/* Main Multi-Column Footer */}
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          
          {/* Brand & Mission Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group focus:outline-none">
              <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-black text-sm tracking-tight shadow-md transition-transform group-hover:scale-105">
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
              The modern, private online tools suite. Edit PDFs in-browser, compress and resize images, transcode multimedia, and automate cold outreach with absolute client-side data privacy.
            </p>

            <div className="pt-2 flex flex-col gap-2 text-xs text-zinc-500 font-mono">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Server File Retention • 100% Local CPU</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Sub-Second Processing with WebAssembly</span>
              </div>
            </div>
          </div>

          {/* Column 1: Career & Resume */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Career &amp; Hiring</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/resume-builder" className="hover:text-white transition-colors font-medium text-emerald-300">
                  Free ATS Resume Builder
                </Link>
              </li>
              <li>
                <Link href="/tools/recruiter-matcher" className="hover:text-white transition-colors">
                  Recruiter JD Matcher
                </Link>
              </li>
              <li>
                <Link href="/tools/invoice-generator" className="hover:text-white transition-colors">
                  Invoice &amp; Receipt Maker
                </Link>
              </li>
              <li>
                <Link href="/tools/bulk-mailer" className="hover:text-white transition-colors">
                  Bulk Mailer (Gmail API)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Popular Utilities */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-cyan-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>High-Traffic Tools</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/qr-code-generator" className="hover:text-white transition-colors font-medium text-cyan-300">
                  Custom QR Code Studio
                </Link>
              </li>
              <li>
                <Link href="/tools/terabox-downloader" className="hover:text-white transition-colors font-medium text-purple-300">
                  TeraBox Direct Downloader
                </Link>
              </li>
              <li>
                <Link href="/tools/word-counter" className="hover:text-white transition-colors">
                  Word &amp; Character Counter
                </Link>
              </li>
              <li>
                <Link href="/tools/case-converter" className="hover:text-white transition-colors">
                  Case Converter Online
                </Link>
              </li>
              <li>
                <Link href="/tools/diff-checker" className="hover:text-white transition-colors">
                  Diff Checker (Text &amp; Code)
                </Link>
              </li>
              <li>
                <Link href="/tools/password-generator" className="hover:text-white transition-colors">
                  Secure Password Maker
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: PDF & Documents */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-rose-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              <span>PDF &amp; Documents</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/pdf-editor" className="hover:text-white transition-colors font-medium text-rose-300">
                  Interactive PDF Editor
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite?tab=compress" className="hover:text-white transition-colors">
                  PDF Compressor (-70%)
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
                  Merge Multiple PDFs
                </Link>
              </li>
              <li>
                <Link href="/tools/pdf-suite" className="hover:text-white transition-colors font-medium text-zinc-300">
                  All PDF Tools →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Media & Developer */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-indigo-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span>Media &amp; Code</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/tools/image-resizer" className="hover:text-white transition-colors">
                  Image Compressor Studio
                </Link>
              </li>
              <li>
                <Link href="/tools/json-formatter" className="hover:text-white transition-colors">
                  JSON Formatter &amp; Validator
                </Link>
              </li>
              <li>
                <Link href="/tools/json-to-ts" className="hover:text-white transition-colors">
                  JSON to TypeScript
                </Link>
              </li>
              <li>
                <Link href="/tools/file-converter" className="hover:text-white transition-colors">
                  Universal File Converter
                </Link>
              </li>
              <li>
                <Link href="/tools/domain-checker" className="hover:text-white transition-colors">
                  Domain WHOIS &amp; DNS
                </Link>
              </li>
              <li>
                <Link href="/tools/irctc" className="hover:text-white transition-colors">
                  IRCTC Rail Status Radar
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Company & Legal */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-zinc-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
              <span>About &amp; Trust</span>
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About ToolOut
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy (Client-Side)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            &copy; {new Date().getFullYear()} ToolOut Platform. Built with privacy-first client-side computing architecture.
          </div>

          <div className="flex flex-wrap items-center gap-6 text-zinc-400">
            <Link
              href="/contact"
              className="hover:text-white transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/privacy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-white transition-colors"
            >
              Terms
            </Link>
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
