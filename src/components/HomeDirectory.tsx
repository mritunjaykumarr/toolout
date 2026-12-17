"use client";

import { useEffect, useMemo, useRef, useState, useCallback, startTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Command,
  Plus,
  Minus,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { TOOLS, CATEGORIES } from "@/lib/tools";
import ToolCard from "./ToolCard";
import { useToolbox } from "./ToolPreferences";

// Popular quicklinks under search bar
const popularQuickLinks = [
  { label: "UPI QR", path: "/tools/upi-qr-generator" },
  { label: "Govt exam photo", path: "/tools/exam-photo-resizer" },
  { label: "Passport grid", path: "/tools/passport-photo-maker" },
  { label: "Document to 200KB", path: "/tools/doc-to-pdf" },
  { label: "Age calculator", path: "/tools/age-calculator" },
  { label: "Biodata maker", path: "/tools/biodata-maker" },
  { label: "JSON formatter", path: "/tools/json-formatter" },
];

// Toolbox Hero preview tab mapping
const previewTabs = ["Popular", "Media", "Developer", "Documents", "Text", "All"] as const;
type PreviewTab = (typeof previewTabs)[number];

const previewTabTools: Record<PreviewTab, string[]> = {
  Popular: [
    "exam-photo-resizer",
    "upi-qr-generator",
    "passport-photo-maker",
    "doc-to-pdf",
    "age-calculator",
    "biodata-maker",
  ],
  Media: [
    "pdf-suite",
    "passport-photo-maker",
    "image-resizer",
    "hd-background-remover",
    "file-converter",
    "doc-to-pdf",
  ],
  Developer: [
    "json-formatter",
    "diff-checker",
    "json-to-ts",
    "playground",
    "dev-utils",
    "domain-checker",
  ],
  Documents: [
    "pdf-editor",
    "word-to-pdf",
    "pdf-to-word",
    "resume-builder",
    "doc-to-pdf",
    "invoice-generator",
  ],
  Text: [
    "ai-humanizer",
    "word-counter",
    "case-converter",
    "ats-checker",
    "biodata-maker",
    "diff-checker",
  ],
  All: [
    "upi-qr-generator",
    "exam-photo-resizer",
    "passport-photo-maker",
    "biodata-maker",
    "age-calculator",
    "doc-to-pdf",
  ],
};

// Pastel colors for the 6 ledger rows
const ledgerPastels = [
  "#EFC15A", // marigold
  "#CFDCC8", // sage
  "#BFD3E6", // sky
  "#F0C7B8", // blush
  "#F6D9A8", // sand
  "#E6D5F0", // lilac
];

// Made for India Editorial Collections
const editorialCollections = [
  {
    title: "Government exam kit",
    color: "var(--art-sand)", // Sand
    desc: "SSC, UPSC, State PSC & Railway exams. Photo & signature resizer, cut-off age calculator with quota relaxation, and 100/200KB PDF compression.",
    tools: [
      { id: "exam-photo-resizer", label: "Govt Exam Photo & Signature Resizer", path: "/tools/exam-photo-resizer" },
      { id: "age-calculator", label: "Govt Job Age Calculator", path: "/tools/age-calculator" },
      { id: "doc-to-pdf", label: "Document to 100/200KB PDF", path: "/tools/doc-to-pdf" },
      { id: "passport-photo-maker", label: "Passport Photo Grid Sheet", path: "/tools/passport-photo-maker" },
    ],
  },
  {
    title: "Documents & ID",
    color: "var(--art-blush)", // Blush
    desc: "Paperwork made calm and precise. Print 8 or 16 passport photos on standard paper, compress Aadhaar cards, and create 1-page A4 biodatas.",
    tools: [
      { id: "passport-photo-maker", label: "Passport Photo Grid Sheet", path: "/tools/passport-photo-maker" },
      { id: "biodata-maker", label: "Matrimonial & Job Biodata Maker", path: "/tools/biodata-maker" },
      { id: "doc-to-pdf", label: "Document to 100/200KB PDF", path: "/tools/doc-to-pdf" },
      { id: "pdf-suite", label: "PDF Suite & Editor", path: "/tools/pdf-suite" },
    ],
  },
  {
    title: "Payments & business",
    color: "var(--art-marigold)", // Marigold
    desc: "Everyday billing and customer utilities for Indian businesses. Instant UPI payment QRs for GPay/PhonePe, clean PDF invoices, and domain checkers.",
    tools: [
      { id: "upi-qr-generator", label: "UPI QR Code Generator", path: "/tools/upi-qr-generator" },
      { id: "invoice-generator", label: "Professional Invoice Generator", path: "/tools/invoice-generator" },
      { id: "bulk-mailer", label: "Bulk Mailer with CSV Support", path: "/tools/bulk-mailer" },
      { id: "domain-checker", label: "Domain WHOIS & DNS Checker", path: "/tools/domain-checker" },
    ],
  },
];

// Marquee items
const marqueeItems = [
  "UPI QR Generator",
  "Govt Exam Photo Resizer",
  "Passport Photo Grid",
  "Document to 200KB PDF",
  "Govt Job Age Calculator",
  "Matrimonial Biodata Maker",
  "JSON Formatter",
  "AI ATS Resume Checker",
  "PDF Suite & Editor",
  "Image Compressor",
  "AI Text Humanizer",
  "Invoice Generator",
  "Code Playground",
  "Diff Checker",
  "MCQ Quiz Maker",
  "URL Shortener",
];

// FAQs
const questions = [
  {
    q: "Are the tools free to use?",
    a: "Yes, every tool in this collection is 100% free to use with no hidden paywalls, subscriptions, or credit card requirements. You can process documents, generate QR codes, and convert files as often as you need.",
  },
  {
    q: "Do my files stay on my device?",
    a: "Yes. Most file, PDF, image, resume, and text tools process your content entirely inside your web browser using client-side WebAssembly and modern browser APIs. Your files never get uploaded to our server unless a specialized external service (such as domain WHOIS lookups) is explicitly required.",
  },
  {
    q: "Can I save my favorite tools?",
    a: "Yes. Simply click the bookmark icon on any tool card or in the tool workspace. Your saved tools are stored directly in your local browser so they remain readily available whenever you return.",
  },
  {
    q: "Can I use ToolOut on my phone?",
    a: "Absolutely. ToolOut is fully responsive and optimized for mobile devices, tablets, and desktop browsers alike. All utilities adapt comfortably to touch screens with large tap targets and clear layouts.",
  },
];

interface HomeGuide {
  slug: string;
  title: string;
  category: string;
}

export default function HomeDirectory({ guides }: { guides: HomeGuide[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("recommended");
  const [activePreviewTab, setActivePreviewTab] = useState<PreviewTab>("Popular");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const { saved, recent, storageNotice } = useToolbox();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const syncQuery = useCallback((nextQuery: string, requested: string) => {
    startTransition(() => {
      setQuery(nextQuery);
      setCategory(
        CATEGORIES.some((item) => item.key === requested) || requested === "saved"
          ? requested
          : "all"
      );
    });
  }, []);

  // Read URL query/hash on mount and on navigation without triggering Next.js Suspense bailout
  useEffect(() => {
    let isFirst = true;
    const syncFromLocation = () => {
      const sp = new URLSearchParams(window.location.search);
      const qVal = sp.get("q") || "";
      const hashSaved = window.location.hash === "#saved-tools";
      const catVal = hashSaved ? "saved" : sp.get("category") || "all";
      if (isFirst) {
        isFirst = false;
        if (!qVal && catVal === "all") return;
      }
      syncQuery(qVal, catVal);
      if (hashSaved) {
        document.getElementById("tool-directory")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    window.addEventListener("hashchange", syncFromLocation);
    window.addEventListener("toolout-url-change", syncFromLocation);
    return () => {
      window.removeEventListener("popstate", syncFromLocation);
      window.removeEventListener("hashchange", syncFromLocation);
      window.removeEventListener("toolout-url-change", syncFromLocation);
    };
  }, [syncQuery]);

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filtered tools
  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const result = TOOLS.filter(
      (tool) =>
        (category === "all" ||
          (category === "saved"
            ? saved.includes(tool.id)
            : category === "trending"
            ? tool.isTrending
            : tool.category === category)) &&
        terms.every((term) =>
          [tool.title, tool.desc, tool.id, ...tool.tags].join(" ").toLowerCase().includes(term)
        )
    );
    return sort === "az" ? [...result].sort((a, b) => a.title.localeCompare(b.title)) : result;
  }, [query, category, sort, saved]);

  const selectCategory = (value: string) => {
    setCategory(value);
    const url = new URL(window.location.href);
    if (value === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", value);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}#tool-directory`);
  };

  const submitHeroSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}#tool-directory`);
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("tool-directory")?.scrollIntoView({
      block: "start",
      behavior: reducedMotion ? "instant" : "smooth",
    });
  };

  const previewToolsList = useMemo(() => {
    const ids = previewTabTools[activePreviewTab] || previewTabTools.Popular;
    return ids
      .map((id) => TOOLS.find((t) => t.id === id))
      .filter((t): t is (typeof TOOLS)[number] => Boolean(t));
  }, [activePreviewTab]);

  return (
    <div className="editorial-landing">

      {/* ========================================================================= */}
      {/* 2. HERO SECTION (Warm Editorial 2-column layout)                          */}
      {/* ========================================================================= */}
      <section className="editorial-hero">
        <div className="safe-container editorial-hero-inner">
          {/* Left Column (~690px) */}
          <div className="editorial-hero-left">
            {/* Small label with vermilion dot (no pill container) */}
            <div className="hero-editorial-label">
              <span className="hero-vermilion-dot" />
              <span>33 FREE TOOLS · SIMPLE. FAST. NO INSTALLATION.</span>
            </div>

            {/* Headline: Instrument Serif 110-120px with vermilion italic key phrase */}
            <h1 className="hero-editorial-headline">
              Everyday tools for <em>real work.</em>
            </h1>

            {/* Subtext: Inter 17-18px */}
            <p className="hero-editorial-subtext">
              ToolOut brings all your essential tools together — from PDFs and images to JSON,
              text and more. Simple, fast and free to use.
            </p>

            {/* Search Bar: 600×70, #FFFCF5, 1.5px ink border, 5px hard shadow, 52px vermilion go button */}
            <form className="hero-editorial-search" role="search" onSubmit={submitHeroSearch}>
              <Search size={22} className="hero-search-icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a tool (e.g. image resize, pdf, json...)"
                autoComplete="off"
                aria-label="Find a tool"
              />
              <button type="submit" className="hero-search-go" aria-label="Search tools">
                <ArrowRight size={20} />
              </button>
            </form>

            {/* Popular quicklinks: Dotted-underlined text links (not chips) */}
            <div className="hero-popular-row">
              <span className="hero-popular-label">Popular:</span>
              <div className="hero-popular-links">
                {popularQuickLinks.map((item, idx) => (
                  <span key={item.path} className="hero-popular-item">
                    <Link href={item.path} prefetch={false} className="hero-popular-link">
                      {item.label}
                    </Link>
                    {idx < popularQuickLinks.length - 1 && <span className="hero-popular-sep">·</span>}
                  </span>
                ))}
              </div>
            </div>

            {/* Three Trust items with green ticks (#2F6B4A) */}
            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <Check size={16} strokeWidth={2.4} className="hero-trust-check" />
                <span>Free to use</span>
              </span>
              <span className="hero-trust-item">
                <Check size={16} strokeWidth={2.4} className="hero-trust-check" />
                <span>No installation</span>
              </span>
              <span className="hero-trust-item">
                <Check size={16} strokeWidth={2.4} className="hero-trust-check" />
                <span>Works on any device</span>
              </span>
            </div>

            {/* Sign-in line with brand icons */}
            <div className="hero-signin-line">
              <span className="hero-signin-tag">NEW</span>
              <span className="hero-signin-label">— Now sign in with</span>
              <div className="hero-brand-icons" aria-label="Available sign in providers">
                <Link href="/login" prefetch={false} className="hero-brand-icon" title="Google">
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Google</span>
                </Link>
                <Link href="/login" prefetch={false} className="hero-brand-icon" title="GitHub">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span>GitHub</span>
                </Link>
                <Link href="/login" prefetch={false} className="hero-brand-icon" title="LinkedIn">
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#0A66C2" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14z" />
                    <path fill="#FFF" d="M8.5 19H6.1V10.9h2.4V19zM7.3 9.8c-.8 0-1.4-.6-1.4-1.4s.6-1.4 1.4-1.4 1.4.6 1.4 1.4-.6 1.4-1.4 1.4zm10.7 9.2h-2.4v-4c0-1-.4-1.6-1.3-1.6-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.8v3.8h-2.4s.03-7.3 0-8.1h2.4v1.1c.3-.5 1-1.2 2.3-1.2 1.7 0 3 1.1 3 3.5V19z" />
                  </svg>
                  <span>LinkedIn</span>
                </Link>
                <Link href="/login" prefetch={false} className="hero-brand-icon" title="Facebook">
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    <path fill="#FFF" d="M16.671 15.463l.532-3.47h-3.328V9.743c0-.949.465-1.874 1.956-1.874h1.533V4.916s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.663H7.078v3.47h3.067v8.385c.613.097 1.24.148 1.878.148.638 0 1.265-.051 1.878-.148v-8.385h2.77z" />
                  </svg>
                  <span>Facebook</span>
                </Link>
                <Link href="/login" prefetch={false} className="hero-brand-icon" title="X">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: "The toolbox" card with 100% free marigold sticker */}
          <div className="editorial-hero-right">
            <div className="toolbox-editorial-card">
              {/* Playful Human Detail: Marigold "100% free" round sticker rotated -10deg */}
              <div className="toolbox-free-sticker" aria-hidden="true">
                <span>100%</span>
                <span className="sticker-sub">FREE</span>
              </div>

              {/* Toolbox Header with "01 — 33" counter */}
              <div className="toolbox-card-header">
                <div className="toolbox-card-title-wrap">
                  <span className="toolbox-ink-dot" />
                  <h2 className="toolbox-card-title">The toolbox</h2>
                </div>
                <span className="toolbox-counter">01 — {TOOLS.length}</span>
              </div>

              {/* Simple Text Tabs: active = bold with vermilion underline */}
              <div className="toolbox-tabs-bar" role="tablist">
                {previewTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activePreviewTab === tab}
                    onClick={() => setActivePreviewTab(tab)}
                    className={`toolbox-tab-btn ${activePreviewTab === tab ? "is-active" : ""}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Ledger-style numbered list of 6 tools (01–06), 76px high each */}
              <div className="toolbox-ledger-list">
                {previewToolsList.map((tool, idx) => {
                  const Icon = tool.icon;
                  const pastelBg = ledgerPastels[idx % ledgerPastels.length];
                  return (
                    <Link
                      key={tool.id}
                      href={tool.path}
                      prefetch={false}
                      className="toolbox-ledger-row"
                    >
                      <span className="ledger-num">0{idx + 1}</span>
                      <div
                        className="ledger-icon-tile"
                        style={{ backgroundColor: pastelBg, color: "#17140F" }}
                        aria-hidden="true"
                      >
                        <Icon size={20} strokeWidth={1.7} />
                      </div>
                      <div className="ledger-info">
                        <h3 className="ledger-title">{tool.title}</h3>
                        <p className="ledger-desc">{tool.desc}</p>
                      </div>
                      <span className="ledger-arrow" aria-hidden="true">
                        <ArrowUpRight size={17} strokeWidth={1.8} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. MARQUEE BAND (58px, ink background, Instrument Serif 26px, marigold ✱)  */}
      {/* ========================================================================= */}
      <section className="editorial-marquee-band" aria-label="Highlighted tools list">
        <div className="marquee-track">
          <div className="marquee-content">
            {marqueeItems.map((item, idx) => (
              <span key={`${item}-${idx}`} className="marquee-item">
                <span>{item}</span>
                <span className="marquee-star">✱</span>
              </span>
            ))}
          </div>
          {/* Duplicate content for seamless infinite CSS loop */}
          <div className="marquee-content" aria-hidden="true">
            {marqueeItems.map((item, idx) => (
              <span key={`dup-${item}-${idx}`} className="marquee-item">
                <span>{item}</span>
                <span className="marquee-star">✱</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. BROWSE ALL TOOLS (Main directory with 228px category sidebar & 3 cols)  */}
      {/* ========================================================================= */}
      <section id="tool-directory" className="safe-container editorial-directory-section" aria-labelledby="directory-heading">
        {/* Header: Title in Instrument Serif, subtitle, Sort dropdown */}
        <div className="directory-header-row">
          <div>
            <h2 id="directory-heading" className="directory-serif-title">
              All tools
            </h2>
            <p className="directory-serif-subtitle">
              {filtered.length} {filtered.length === 1 ? "tool" : "tools"} to explore
            </p>
          </div>

          <div className="directory-sort-wrap">
            <label className="directory-sort-label">
              <span className="sr-only">Sort tools</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="editorial-sort-select"
              >
                <option value="recommended">Recommended ▾</option>
                <option value="az">Name: A-Z ▾</option>
              </select>
            </label>
          </div>
        </div>

        {/* Directory Layout: 228px Sidebar + 3-column ToolCard Grid */}
        <div className="directory-editorial-layout">
          {/* Left Sidebar (228px) */}
          <aside className="directory-sidebar-editorial" aria-label="Browse by category">
            <span className="sidebar-editorial-label">BROWSE BY CATEGORY</span>
            <div className="sidebar-category-nav">
              {CATEGORIES.filter((item) => item.key !== "trending").map((item) => {
                const Icon = item.icon;
                const count =
                  item.key === "all"
                    ? TOOLS.length
                    : TOOLS.filter((t) => t.category === item.key).length;
                const isActive = category === item.key;
                return (
                  <button
                    type="button"
                    key={item.key}
                    onClick={() => selectCategory(item.key)}
                    className={`sidebar-category-btn ${isActive ? "is-active" : ""}`}
                    aria-pressed={isActive}
                  >
                    <Icon size={16} strokeWidth={1.7} />
                    <span className="cat-btn-label">{item.label}</span>
                    <span className="cat-btn-count">{count}</span>
                  </button>
                );
              })}

              {/* Saved tools category row */}
              <button
                type="button"
                onClick={() => selectCategory("saved")}
                className={`sidebar-category-btn ${category === "saved" ? "is-active" : ""}`}
                aria-pressed={category === "saved"}
              >
                <Bookmark size={16} strokeWidth={1.7} />
                <span className="cat-btn-label">Saved tools</span>
                <span className="cat-btn-count">{saved.length}</span>
              </button>
            </div>

            {/* Sidebar Editorial Note */}
            <div className="sidebar-editorial-box">
              <div className="sidebar-box-top">
                <Sparkles size={16} strokeWidth={1.8} />
                <h4>Your personal kit</h4>
              </div>
              <p>Bookmark any utility with the ribbon icon. It stays saved on your device without an account.</p>
              <Link href="/contact" prefetch={false} className="sidebar-suggest-link">
                <span>Request a tool</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </aside>

          {/* Right Tools Grid (3 columns, 20px gap) */}
          <div className="directory-editorial-content" id="directory-results">
            {/* Recent tools pill row if user used any recently */}
            {recent.length > 0 && category === "all" && !query && (
              <div className="editorial-recent-bar">
                <span className="recent-bar-label">Recently used:</span>
                <div className="recent-bar-items">
                  {recent
                    .map((id) => TOOLS.find((t) => t.id === id))
                    .filter((t): t is (typeof TOOLS)[number] => Boolean(t))
                    .slice(0, 3)
                    .map((tool) => (
                      <Link key={tool.id} href={tool.path} prefetch={false} className="recent-tool-pill">
                        <span>{tool.title}</span>
                        <ArrowUpRight size={12} />
                      </Link>
                    ))}
                </div>
              </div>
            )}

            {/* 3-column Card Grid */}
            <div className="editorial-tool-grid">
              {filtered.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>

            {/* Empty State */}
            {filtered.length === 0 && (
              <div className="editorial-empty-state">
                <Search size={32} strokeWidth={1.5} />
                <h3>No tools found matching your search.</h3>
                <p>Try clearing your search query or choosing another category from the sidebar.</p>
                <button
                  type="button"
                  className="editorial-clear-btn"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                    window.history.replaceState(null, "", "/#tool-directory");
                  }}
                >
                  View all 33 tools
                </button>
              </div>
            )}

            {storageNotice && (
              <p className="editorial-storage-notice" role="status">
                {storageNotice}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. COLLECTIONS ("Made for India" — 3 large pastel editorial cards)         */}
      {/* ========================================================================= */}
      <section id="collections" className="safe-container editorial-collections-section">
        <div className="collections-heading-wrap">
          <span className="editorial-section-kicker">COLLECTIONS</span>
          <h2 className="collections-serif-title">Made for India.</h2>
          <p className="collections-subtitle">
            Curated micro-toolkits designed specifically for everyday Indian applications, competitive exams, and business paperwork.
          </p>
        </div>

        <div className="collections-card-grid">
          {editorialCollections.map((col) => (
            <div
              key={col.title}
              className="editorial-collection-card"
              style={{ backgroundColor: col.color }}
            >
              <div className="collection-card-inner">
                <span className="collection-kicker">CURATED TOOLKIT</span>
                <h3 className="collection-card-title">{col.title}</h3>
                <p className="collection-card-desc">{col.desc}</p>

                <div className="collection-hairline" />

                <div className="collection-tools-list">
                  {col.tools.map((item, idx) => (
                    <Link key={item.id} href={item.path} prefetch={false} className="collection-tool-row">
                      <span className="collection-tool-idx">0{idx + 1}</span>
                      <span className="collection-tool-name">{item.label}</span>
                      <ArrowUpRight size={15} strokeWidth={1.8} className="collection-tool-arr" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. HOW IT WORKS (3 steps with large serif numerals 01 02 03 + Privacy)     */}
      {/* ========================================================================= */}
      <section className="safe-container editorial-how-it-works">
        <div className="how-it-works-header">
          <span className="editorial-section-kicker">WORKFLOW</span>
          <h2 className="how-serif-title">Three steps. Zero detour.</h2>
          <p className="how-subtitle">
            No registration gates, no software installation, and no complex settings. Pick what you need and get right to work.
          </p>
        </div>

        <div className="how-steps-grid">
          <div className="how-step-card">
            <span className="how-step-num">01</span>
            <h3 className="how-step-title">Choose a tool</h3>
            <p className="how-step-desc">
              Select from 33 handpicked micro-tools designed specifically for everyday tasks, documents, and code.
            </p>
          </div>

          <div className="how-step-card">
            <span className="how-step-num">02</span>
            <h3 className="how-step-title">Upload or type</h3>
            <p className="how-step-desc">
              Drop your image, paste your text, or configure your parameters. Everything processes cleanly in real time.
            </p>
          </div>

          <div className="how-step-card">
            <span className="how-step-num">03</span>
            <h3 className="how-step-title">Download instantly</h3>
            <p className="how-step-desc">
              Export your compressed PDF, download your customized passport grid, or copy formatted data straight to your clipboard.
            </p>
          </div>
        </div>

        {/* Privacy Reassurance Banner */}
        <div className="editorial-privacy-banner">
          <div className="privacy-banner-icon">
            <ShieldCheck size={22} strokeWidth={2} />
          </div>
          <div className="privacy-banner-text">
            <h4>Privacy promise</h4>
            <p>
              Files, photos, and documents are processed locally inside your web browser. Nothing touches our servers without your consent.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. FAQ (Simple accordion with hairline dividers, serif questions)          */}
      {/* ========================================================================= */}
      <section className="safe-container py-14 sm:py-20" aria-labelledby="guides-title">
        <div className="faq-editorial-header">
          <span className="editorial-section-kicker">GUIDES</span>
          <h2 id="guides-title" className="faq-serif-title">Help with the tricky parts.</h2>
          <p className="faq-editorial-subtitle">
            Short guides on exam uploads, PDFs, resumes, images, QR codes and JSON.
          </p>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 border-t border-[var(--border-soft)]">
          {guides.map((guide) => (
            <li key={guide.slug} className="border-b border-[var(--border-soft)]">
              <Link
                href={`/blog/${guide.slug}`}
                prefetch={false}
                className="group flex items-center justify-between gap-4 py-4 text-[var(--text)] hover:text-[var(--accent)] transition-colors"
              >
                <span className="min-w-0">
                  <span className="block text-xs text-[var(--text-3)] mb-1">{guide.category}</span>
                  <span className="block text-base font-semibold leading-snug">{guide.title}</span>
                </span>
                <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="safe-container editorial-faq-section" aria-labelledby="faq-title">
        <div className="faq-editorial-header">
          <span className="editorial-section-kicker">QUESTIONS & ANSWERS</span>
          <h2 id="faq-title" className="faq-serif-title">Small questions. Straight answers.</h2>
          <p className="faq-editorial-subtitle">
            Clear facts about how ToolOut runs, how your data is protected, and how to get the most from the toolbox.
          </p>
        </div>

        <div className="faq-editorial-accordion">
          {questions.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q} className={`editorial-faq-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="editorial-faq-trigger"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                >
                  <span className="editorial-faq-q">
                    <span className="faq-q-num">0{idx + 1}</span>
                    <span className="faq-q-serif">{item.q}</span>
                  </span>
                  <span className="editorial-faq-icon" aria-hidden="true">
                    {isOpen ? <Minus size={17} strokeWidth={2} /> : <Plus size={17} strokeWidth={2} />}
                  </span>
                </button>
                {/* Always rendered so crawlers can read closed answers */}
                <div className="editorial-faq-answer" hidden={!isOpen}>
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Closing Contact Note */}
        <div className="faq-editorial-footer-note">
          <span>Need a hand with something else?</span>
          <Link href="/contact" prefetch={false} className="faq-contact-link">
            <span>Contact our team</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. CLOSING CARD (Pre-footer editorial callout)                            */}
      {/* ========================================================================= */}
      <section className="safe-container editorial-closing-section">
        <div className="editorial-closing-card">
          <div className="closing-content">
            <span className="editorial-section-kicker">READY WHEN YOU ARE</span>
            <h2 className="closing-serif-title">Your next task? Consider it started.</h2>
            <p className="closing-desc">
              All 33 everyday micro-tools remain completely free, private, and available without installation in your browser.
            </p>
          </div>
          <div className="closing-action-wrap">
            <a href="#tool-directory" className="closing-ink-btn">
              <span>Open the toolbox</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
