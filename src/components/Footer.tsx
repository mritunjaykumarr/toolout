"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Command, Mail, Sparkles } from "lucide-react";

const footerColumns = [
  {
    title: "POPULAR TOOLS",
    links: [
      { label: "Govt Exam Photo Resizer", href: "/tools/exam-photo-resizer" },
      { label: "UPI QR Code Generator", href: "/tools/upi-qr-generator" },
      { label: "Passport Photo Grid Sheet", href: "/tools/passport-photo-maker" },
      { label: "Document to 100/200KB PDF", href: "/tools/doc-to-pdf" },
      { label: "Govt Job Age Calculator", href: "/tools/age-calculator" },
      { label: "Matrimonial & Job Biodata", href: "/tools/biodata-maker" },
    ],
  },
  {
    title: "DEVELOPER & CODE",
    links: [
      { label: "JSON Formatter & Validator", href: "/tools/json-formatter" },
      { label: "Side-by-Side Diff Checker", href: "/tools/diff-checker" },
      { label: "JSON to TypeScript", href: "/tools/json-to-ts" },
      { label: "HTML/CSS/JS Playground", href: "/tools/playground" },
      { label: "Developer Utilities & UUID", href: "/tools/dev-utils" },
      { label: "Domain WHOIS & DNS", href: "/tools/domain-checker" },
    ],
  },
  {
    title: "WRITING & CAREER",
    links: [
      { label: "AI ATS Resume Checker", href: "/tools/ats-checker" },
      { label: "ATS Resume Builder", href: "/tools/resume-builder" },
      { label: "AI Text Humanizer", href: "/tools/ai-humanizer" },
      { label: "Word & Character Counter", href: "/tools/word-counter" },
      { label: "Case Converter", href: "/tools/case-converter" },
      { label: "Professional Invoice Maker", href: "/tools/invoice-generator" },
    ],
  },
  {
    title: "COMPANY & LEGAL",
    links: [
      { label: "Blog & Editorial Guides", href: "/blog" },
      { label: "Our Story & Manifesto", href: "/about" },
      { label: "Contact & Feedback", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "XML Sitemap", href: "/sitemap" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();

  // Match Header: login and standalone screens have no site chrome
  if (
    pathname === "/login" ||
    pathname.startsWith("/auth") ||
    pathname === "/account" ||
    pathname.startsWith("/dashboard")
  ) {
    return null;
  }

  return (
    <footer className="editorial-footer">
      <div className="safe-container">
        {/* Suggestion Box: Top editorial strip */}
        <div className="editorial-footer-cta">
          <div className="footer-cta-left">
            <div className="footer-cta-label">
              <Sparkles size={14} className="text-[#EFC15A]" />
              <span>REQUEST A TOOL</span>
            </div>
            <h3 className="footer-cta-heading">Missing a tool in your workflow?</h3>
            <p className="footer-cta-desc">
              Tell us what utility you need next. We design and ship requested micro-tools quickly.
            </p>
          </div>
          <div className="footer-cta-actions">
            <Link href="/contact" className="footer-cta-btn">
              <span>Suggest a Tool</span>
              <ArrowUpRight size={15} />
            </Link>
            <a href="mailto:support@toolout.online" className="footer-cta-email">
              <Mail size={14} />
              <span>support@toolout.online</span>
            </a>
          </div>
        </div>

        {/* Hairline Separator with Marigold Tint */}
        <div className="editorial-footer-divider" />

        {/* Main Columns Grid: Brand Column + 4 Link Columns */}
        <div className="editorial-footer-grid">
          {/* Brand Column */}
          <div className="footer-brand-column">
            <Link href="/" className="footer-brand-link" aria-label="ToolOut home">
              <span className="footer-brand-mark">
                <Command size={20} strokeWidth={2.4} />
              </span>
              <span className="footer-brand-wordmark">
                toolout<span className="footer-vermilion-dot">.</span>
              </span>
            </Link>
            <p className="footer-brand-bio">
              A calm, free collection of 33 everyday micro-tools crafted for Indian users and developers.
              Fast, privacy-first, and runs directly in your browser.
            </p>
            <div className="footer-trust-badge">
              <span className="footer-badge-dot" />
              <span>100% Free · No Software Install · Browser Native</span>
            </div>
          </div>

          {/* 4 Link Columns */}
          {footerColumns.map((col) => (
            <div key={col.title} className="footer-link-col">
              <h4 className="footer-col-title">{col.title}</h4>
              <ul className="footer-col-links">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} prefetch={false} className="footer-nav-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar: Copyright line with marigold ✱ */}
        <div className="editorial-footer-bottom">
          <p className="footer-bottom-copy">
            © {new Date().getFullYear()} ToolOut. Built with care for real work.
          </p>
          <div className="footer-bottom-meta">
            <span>Made for India</span>
            <span className="footer-star">✱</span>
            <span>All tools run locally in your browser</span>
            <span className="footer-star">✱</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("toolout-open-cookie-settings"))}
              className="underline decoration-dotted underline-offset-4 hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              Cookie settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
