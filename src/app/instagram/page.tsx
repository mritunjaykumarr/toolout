import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  Camera,
  FileCheck2,
  FileText,
  Grid,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata(
    "/instagram",
    "ToolOut India — Free Tools from Instagram (@tooloutindia)",
    "Direct links to ToolOut's 7 most popular free tools: Govt Exam Photo Resizer, UPI QR Generator, 200KB PDF, Age Calculator, Passport Photo Grid, Biodata Maker & AI ATS Checker."
  ),
  // Link-in-bio page: repeats the tool list, so it should not compete in search.
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
};

const UTM_SUFFIX = "?utm_source=instagram&utm_medium=bio";

const HERO_TOOLS = [
  {
    name: "Govt Exam Photo & Signature Resizer",
    desc: "SSC, UPSC, IBPS & exam presets (20–50KB photo, 10–20KB signature).",
    href: `/tools/exam-photo-resizer${UTM_SUFFIX}`,
    badge: "In-Browser",
    icon: Camera,
  },
  {
    name: "UPI QR Code Generator",
    desc: "Fixed-amount or open UPI QR with payment note. Download PNG or SVG.",
    href: `/tools/upi-qr-generator${UTM_SUFFIX}`,
    badge: "In-Browser",
    icon: QrCode,
  },
  {
    name: "Document to 100/200KB PDF",
    desc: "Convert Aadhaar, PAN & marksheets into a readable PDF under 100KB or 200KB.",
    href: `/tools/doc-to-pdf${UTM_SUFFIX}`,
    badge: "In-Browser",
    icon: FileText,
  },
  {
    name: "Govt Job Age Calculator",
    desc: "Check SSC, UPSC, Bank, Railway & Police cutoff age with category relaxation.",
    href: `/tools/age-calculator${UTM_SUFFIX}`,
    badge: "In-Browser",
    icon: CalendarCheck,
  },
  {
    name: "Passport Photo Grid Sheet",
    desc: "Make 4×6 (6 or 8 photos) or A4 (16 photos) print-ready sheets at 300 DPI.",
    href: `/tools/passport-photo-maker${UTM_SUFFIX}`,
    badge: "In-Browser",
    icon: Grid,
  },
  {
    name: "Matrimonial & Job Biodata Maker",
    desc: "Clean, ready-to-download Indian biodata templates with zero watermark.",
    href: `/tools/biodata-maker${UTM_SUFFIX}`,
    badge: "In-Browser",
    icon: UserCheck,
  },
  {
    name: "AI ATS Resume Checker",
    desc: "Paste your resume & job description to spot missing keywords and ATS score.",
    href: `/tools/ats-checker${UTM_SUFFIX}`,
    badge: "AI-Powered",
    icon: FileCheck2,
  },
];

export default function InstagramLandingPage() {
  return (
    <div className="safe-container py-8 sm:py-12 max-w-2xl mx-auto">
      <div className="text-center space-y-3 mb-7">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--surface)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
          <Sparkles size={12} aria-hidden="true" />
          <span>@tooloutindia · Direct Links</span>
        </div>

        <h1
          className="text-3xl sm:text-4xl leading-[1.1] tracking-[-0.02em] text-[var(--text)]"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Everyday tools, <em className="italic text-[var(--accent)]">zero hassle.</em>
        </h1>

        <p className="text-sm text-[var(--text-2)] max-w-md mx-auto leading-relaxed">
          Free, no-signup tools from our Instagram reels. Pick a tool below and get your work done in seconds.
        </p>

        <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text-3)]">
          <ShieldCheck size={14} className="text-[var(--success)]" aria-hidden="true" />
          <span>No watermark · No app install · Works on mobile &amp; desktop</span>
        </div>
      </div>

      <div className="space-y-3">
        {HERO_TOOLS.map((tool, index) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.name}
              href={tool.href}
              prefetch={false}
              className="group flex items-center gap-3.5 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 no-underline"
              style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
            >
              <div className="w-10 h-10 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--accent)] flex items-center justify-center shrink-0">
                <Icon size={19} aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-mono text-[var(--text-3)]">
                    0{index + 1}
                  </span>
                  <h2 className="text-[15px] font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    {tool.name}
                  </h2>
                  <span className="rounded-full border border-[var(--border-soft)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-2)]">
                    {tool.badge}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-2)] mt-1 leading-relaxed">
                  {tool.desc}
                </p>
              </div>

              <ArrowUpRight
                size={18}
                className="text-[var(--text-3)] group-hover:text-[var(--accent)] shrink-0 transition-colors"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>

      <div className="mt-7 text-center">
        <Link
          href={`/${UTM_SUFFIX}#tool-directory`}
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--text)] text-[var(--surface)] px-5 py-2.5 text-sm font-semibold no-underline hover:opacity-90 transition-opacity"
          style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
        >
          <span>Explore all 33 free tools</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
