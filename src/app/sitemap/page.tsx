import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  ChevronRight,
  Code2,
  FileText,
  Globe2,
  Home,
  Layers3,
  LockKeyhole,
  Receipt,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const metadata: Metadata = {
  title: "Sitemap — Explore ToolOut",
  description: "Browse every ToolOut page and online utility from one clear, organized sitemap.",
  alternates: { canonical: "https://toolout.online/sitemap" },
  openGraph: {
    title: "ToolOut Sitemap — Explore Every Online Tool",
    description: "A visual guide to ToolOut's private, free online tools and essential pages.",
    url: "https://toolout.online/sitemap",
    siteName: "ToolOut",
    type: "website",
  },
};

type SitemapLink = { label: string; href: string; description?: string };
type SitemapBranch = { label: string; description: string; icon: LucideIcon; links: SitemapLink[] };

const corePages: SitemapLink[] = [
  { label: "Home", href: "/", description: "The complete ToolOut collection" },
  { label: "About ToolOut", href: "/about", description: "How the platform works" },
  { label: "Contact", href: "/contact", description: "Questions and partnerships" },
  { label: "Privacy", href: "/privacy", description: "Privacy-first product principles" },
  { label: "Terms", href: "/terms", description: "Terms of service" },
];

const branches: SitemapBranch[] = [
  {
    label: "PDF & Files",
    description: "Create, edit, convert, and compress documents.",
    icon: FileText,
    links: [
      { label: "PDF Editor", href: "/tools/pdf-editor" },
      { label: "PDF Suite", href: "/tools/pdf-suite" },
      { label: "Document to PDF", href: "/tools/doc-to-pdf" },
      { label: "PDF Compressor", href: "/tools/pdf-suite?tab=compress" },
      { label: "Word to PDF", href: "/tools/pdf-suite?tab=word-to-pdf" },
      { label: "PDF to Word", href: "/tools/pdf-suite?tab=pdf-to-word" },
      { label: "File Converter", href: "/tools/file-converter" },
      { label: "Passport Photo Maker", href: "/tools/passport-photo-maker" },
      { label: "QR Code Studio", href: "/tools/qr-code-generator" },
      { label: "Image Compressor", href: "/tools/image-resizer" },
      { label: "HD Background Remover", href: "/tools/hd-background-remover" },
    ],
  },
  {
    label: "Career",
    description: "Prepare stronger applications and everyday documents.",
    icon: BriefcaseBusiness,
    links: [
      { label: "ATS Resume Builder", href: "/tools/resume-builder" },
      { label: "AI ATS Resume Checker", href: "/tools/ats-checker" },
      { label: "Resume Matcher", href: "/tools/recruiter-matcher" },
      { label: "Exam Photo Resizer", href: "/tools/exam-photo-resizer" },
      { label: "Age Calculator", href: "/tools/age-calculator" },
      { label: "Biodata Maker", href: "/tools/biodata-maker" },
    ],
  },
  {
    label: "Developer",
    description: "Focused utilities for building and debugging.",
    icon: Code2,
    links: [
      { label: "JSON Formatter", href: "/tools/json-formatter" },
      { label: "JSON to TypeScript", href: "/tools/json-to-ts" },
      { label: "Diff Checker", href: "/tools/diff-checker" },
      { label: "Code Playground", href: "/tools/playground" },
      { label: "Developer Utilities", href: "/tools/dev-utils" },
    ],
  },
  {
    label: "Business",
    description: "Simple tools for payments, billing, and outreach.",
    icon: Receipt,
    links: [
      { label: "Invoice Generator", href: "/tools/invoice-generator" },
      { label: "UPI QR Code Generator", href: "/tools/upi-qr-generator" },
      { label: "Bulk Mailer", href: "/tools/bulk-mailer" },
    ],
  },
  {
    label: "Web & Utilities",
    description: "Small helpers for domains, text, and secure workflows.",
    icon: Globe2,
    links: [
      { label: "Domain Checker", href: "/tools/domain-checker" },
      { label: "Social Preview", href: "/tools/og-preview" },
      { label: "Word Counter", href: "/tools/word-counter" },
      { label: "Case Converter", href: "/tools/case-converter" },
      { label: "Password Generator", href: "/tools/password-generator" },
    ],
  },
];

function TreeLink({ item }: { item: SitemapLink }) {
  return (
    <Link href={item.href} className="sitemap-tree__link group">
      <span className="sitemap-tree__dot" aria-hidden="true" />
      <span className="min-w-0">
        <span className="sitemap-tree__link-label">{item.label}</span>
        {item.description && <span className="sitemap-tree__link-description">{item.description}</span>}
      </span>
      <ArrowRight className="sitemap-tree__arrow" aria-hidden="true" />
    </Link>
  );
}

export default function SitemapPage() {
  const toolCount = branches.reduce((total, branch) => total + branch.links.length, 0);

  return (
    <main className="sitemap-page">
      <div className="safe-container sitemap-page__container">
        <div className="sitemap-breadcrumb">
          <Link href="/" className="sitemap-breadcrumb__link"><ArrowRight className="h-3.5 w-3.5 rotate-180" />All tools</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sitemap</span>
        </div>

        <section className="sitemap-intro" aria-labelledby="sitemap-heading">
          <div>
            <div className="eyebrow"><Layers3 className="h-3.5 w-3.5" />Explore the workspace</div>
            <h1 id="sitemap-heading">Everything in one clear view.</h1>
            <p>Follow the branches to find the right ToolOut workspace. Every tool opens directly in your browser, with no account required.</p>
          </div>
          <div className="sitemap-intro__badge"><ShieldCheck className="h-4 w-4" /><span>Private by default</span></div>
        </section>

        <section className="sitemap-stats" aria-label="Sitemap summary">
          <div><strong>{toolCount}+</strong><span>focused tools</span></div>
          <div><strong>{branches.length}</strong><span>tool branches</span></div>
          <div><strong>0</strong><span>sign-up steps</span></div>
        </section>

        <section className="sitemap-tree" aria-label="ToolOut site structure">
          <div className="sitemap-tree__root">
            <span className="sitemap-tree__root-icon"><Home className="h-4 w-4" /></span>
            <div><span className="sitemap-tree__root-label">ToolOut</span><span className="sitemap-tree__root-description">Free, private tools for useful work</span></div>
            <Link href="/" className="sitemap-tree__root-action">Open home <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>

          <div className="sitemap-tree__trunk" aria-hidden="true" />
          <div className="sitemap-tree__core">
            <div className="sitemap-branch sitemap-branch--core">
              <div className="sitemap-branch__heading"><span className="sitemap-branch__icon"><Wrench className="h-4 w-4" /></span><div><h2>Core pages</h2><p>Start here for the platform and its policies.</p></div></div>
              <div className="sitemap-tree__links">{corePages.map((item) => <TreeLink key={item.href} item={item} />)}</div>
            </div>
          </div>

          <div className="sitemap-tree__trunk sitemap-tree__trunk--branches" aria-hidden="true" />
          <div className="sitemap-branches">
            {branches.map((branch) => {
              const Icon = branch.icon;
              return (
                <article key={branch.label} className="sitemap-branch">
                  <div className="sitemap-branch__heading"><span className="sitemap-branch__icon"><Icon className="h-4 w-4" /></span><div><h2>{branch.label}</h2><p>{branch.description}</p></div><span className="sitemap-branch__count">{branch.links.length}</span></div>
                  <div className="sitemap-tree__links">{branch.links.map((item) => <TreeLink key={item.href} item={item} />)}</div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="sitemap-footer-cta">
          <div><LockKeyhole className="h-5 w-5" /><div><h2>Built to keep work moving.</h2><p>Choose a focused workspace and finish the task without the usual friction.</p></div></div>
          <Link href="/#tool-directory" className="btn-solid">Browse all tools <ArrowRight className="h-4 w-4" /></Link>
        </section>
      </div>
    </main>
  );
}
