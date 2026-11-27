"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Command, Sparkles, Mail, ShieldCheck, Heart } from "lucide-react";

const footerColumns = [
  {
    title: "POPULAR TOOLS",
    links: [
      { label: "PDF Suite & Editor", href: "/tools/pdf-suite" },
      { label: "Govt Exam Photo Resizer", href: "/tools/exam-photo-resizer" },
      { label: "ATS Resume Builder", href: "/tools/resume-builder" },
      { label: "UPI QR Code Generator", href: "/tools/upi-qr-generator" },
      { label: "Passport Photo Grid", href: "/tools/passport-photo-maker" },
      { label: "Document to 100/200KB", href: "/tools/doc-to-pdf" },
    ],
  },
  {
    title: "DEVELOPER & CODE",
    links: [
      { label: "JSON Formatter", href: "/tools/json-formatter" },
      { label: "JSON to TypeScript", href: "/tools/json-to-ts" },
      { label: "Diff Checker", href: "/tools/diff-checker" },
      { label: "Code Playground", href: "/tools/playground" },
      { label: "Developer Utilities", href: "/tools/dev-utils" },
      { label: "Domain WHOIS Checker", href: "/tools/domain-checker" },
    ],
  },
  {
    title: "WRITING & CAREER",
    links: [
      { label: "AI ATS Resume Checker", href: "/tools/ats-checker" },
      { label: "AI Text Humanizer", href: "/tools/ai-humanizer" },
      { label: "Word & Character Counter", href: "/tools/word-counter" },
      { label: "Case Converter", href: "/tools/case-converter" },
      { label: "Job & Marriage Biodata", href: "/tools/biodata-maker" },
      { label: "Govt Job Age Calculator", href: "/tools/age-calculator" },
    ],
  },
  {
    title: "COMPANY & LEGAL",
    links: [
      { label: "Blog & Technical Guides", href: "/blog" },
      { label: "About ToolOut", href: "/about" },
      { label: "Contact & Support", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "XML Sitemap", href: "/sitemap" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();
  // Match Header: login and standalone screens have no site chrome
  if (pathname === "/login" || pathname.startsWith("/auth") || pathname === "/account" || pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="site-footer">
      <div className="safe-container">
        {/* Top Interactive Suggestion Banner */}
        <div className="footer-cta-banner">
          <div className="footer-cta-content">
            <div className="footer-cta-badge">
              <Sparkles size={13} />
              <span>REQUEST A TOOL</span>
            </div>
            <h3>Missing a tool in your workflow?</h3>
            <p>Tell us what utility you need next. We design and ship requested micro-tools quickly.</p>
          </div>
          <div className="footer-cta-actions">
            <Link href="/contact" className="footer-cta-btn">
              <span>Suggest a Tool</span>
              <ArrowUpRight size={14} />
            </Link>
            <a href="mailto:support@toolout.online" className="footer-cta-secondary">
              <Mail size={14} />
              <span>support@toolout.online</span>
            </a>
          </div>
        </div>

        {/* Main 5-Column Grid */}
        <div className="footer-grid">
          {/* Brand & Mission Column */}
          <div className="footer-brand-col">
            <Link href="/" className="site-brand" aria-label="ToolOut home">
              <span className="brand-mark">
                <Command size={21} strokeWidth={2.3} />
              </span>
              <span>
                toolout<span className="brand-dot">.</span>
              </span>
            </Link>
            <p className="footer-brand-desc">
              Privacy-first micro-tools for documents, PDFs, image optimization, ATS resumes, and developer utilities. Built to run fast, securely, and directly in your browser.
            </p>

            {/* Operational Status Pill */}
            <div className="footer-status-pill">
              <span className="footer-status-dot" />
              <span>32 Free Tools Live &amp; Operational</span>
            </div>

            {/* Built in India Badge */}
            <div className="footer-badge-pill">
              <span>🇮🇳 Built in India • Engineered for everyone</span>
            </div>
          </div>

          {/* Links Columns */}
          {footerColumns.map((col) => (
            <div key={col.title} className="footer-link-col">
              <span className="footer-col-header">{col.title}</span>
              <ul>
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <span>© {new Date().getFullYear()} ToolOut. All rights reserved.</span>
            <div className="footer-bottom-trust">
              <span>
                <ShieldCheck size={13} /> 100% Client-Side Privacy
              </span>
              <span>•</span>
              <span>Zero Intrusive Tracking</span>
            </div>
          </div>

          <div className="footer-bottom-right">
            <a
              href="https://mritify.online"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-creator-link"
            >
              <span>
                Built with <Heart size={12} className="inline-heart-icon" /> by <strong>Mritunjay Kumar</strong>
              </span>
              <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
