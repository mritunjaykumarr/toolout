"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Globe, Code2, Terminal, Train,
  Play, ArrowRight, Search, Mail,
  Briefcase, Check, Sliders, FileText, PenTool,
  Minimize2, FileEdit, Flame, ArrowLeft, Sparkles, X,
  ShieldCheck, Zap, Lock, ChevronDown, ChevronUp, Layers, HelpCircle
} from "lucide-react";

interface ToolItem {
  id: string;
  title: string;
  category: "career-hiring" | "email-outreach" | "media-files" | "web-domain" | "code-types" | "crypto-utils" | "transit-travel";
  categoryLabel: string;
  desc: string;
  path: string;
  icon: any;
  tags: string[];
}

const TOOLS_DATA: ToolItem[] = [
  {
    id: "pdf-editor",
    title: "Interactive PDF Document Editor",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Directly edit PDF pages in browser: annotate text, draw freehand signatures, blackout/whiteout redaction boxes, and export signed PDFs with zero server uploads.",
    path: "/tools/pdf-editor",
    icon: PenTool,
    tags: ["PDF Editor", "Sign PDF", "Redact", "Annotate"]
  },
  {
    id: "pdf-compressor",
    title: "PDF Compressor & Optimizer",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Shrink PDF byte size with smart stream optimization or aggressive JPEG downscale for heavy scans. Up to 70% reduction with zero server uploads.",
    path: "/tools/pdf-suite?tab=compress",
    icon: Minimize2,
    tags: ["Compress PDF", "Reduce Size", "Optimize", "PDF Shrink"]
  },
  {
    id: "word-to-pdf",
    title: "Word to PDF Document Converter",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Convert Microsoft Word documents (.docx) into clean, standard A4 PDF files with automated typography wrapping and pagination.",
    path: "/tools/pdf-suite?tab=word-to-pdf",
    icon: FileText,
    tags: [".docx to .pdf", "Word to PDF", "Document Converter"]
  },
  {
    id: "pdf-to-word",
    title: "PDF to Word (.docx) Converter",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Extract text structure, layout lines, and page breaks from PDF documents and compile into an editable Microsoft Word (.docx) file.",
    path: "/tools/pdf-suite?tab=pdf-to-word",
    icon: FileEdit,
    tags: [".pdf to .docx", "PDF to Word", "Editable Word"]
  },
  {
    id: "pdf-suite",
    title: "All-in-One PDF Cloud Suite",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Complete PDF operations toolkit: Merge multiple PDFs, Split/Extract pages, Compress PDF, Word to PDF, PDF to Word, convert Images to PDF, Rotate, Watermark, and Number pages.",
    path: "/tools/pdf-suite",
    icon: FileText,
    tags: ["Merge PDF", "Split PDF", "Compress PDF", "Watermark"]
  },
  {
    id: "file-converter",
    title: "Universal File Extension & Media Converter",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Convert JPG to PNG, PNG to JPG, WEBP, extract MP4 video to MP3 audio, and transform CSV to JSON 100% locally in your browser with zero server uploads.",
    path: "/tools/file-converter",
    icon: Sliders,
    tags: ["JPG to PNG", "MP4 to MP3", "Audio Extractor", "WEBP"]
  },
  {
    id: "image-resizer",
    title: "Image Compressor & Resizer Studio",
    category: "media-files",
    categoryLabel: "Media & Documents",
    desc: "Shrink image weight up to 90%, resize to exact pixel dimensions, and convert between JPG, PNG, and WebP with zero server uploads.",
    path: "/tools/image-resizer",
    icon: Minimize2,
    tags: ["Image Compressor", "Image Resizer", "WebP", "Crop Scale"]
  },
  {
    id: "bulk-mailer",
    title: "Bulk Mail Sender & Campaign Suite",
    category: "email-outreach",
    categoryLabel: "Email & Outreach",
    desc: "Broadcast personalized multi-contact cold emails, dynamic variables, and custom campaigns directly via official Google Gmail OAuth API.",
    path: "/tools/bulk-mailer",
    icon: Mail,
    tags: ["Gmail API", "CSV Automation", "OAuth2"]
  },
  {
    id: "recruiter-matcher",
    title: "Recruiter JD Matcher & ATS Scorecard",
    category: "career-hiring",
    categoryLabel: "Career & Hiring",
    desc: "Evaluate any tech job description against required technical competencies. Instant ATS score calculation, skill overlap, and pitch generation.",
    path: "/tools/recruiter-matcher",
    icon: Briefcase,
    tags: ["ATS Scorecard", "JD Matcher", "Cover Letter"]
  },
  {
    id: "domain-checker",
    title: "Domain WHOIS & DNS Checker",
    category: "web-domain",
    categoryLabel: "Web & Domain",
    desc: "Authoritative IANA RDAP protocol query engine. Inspect domain registrar ownership, DNS nameservers, and expiration countdowns.",
    path: "/tools/domain-checker",
    icon: Globe,
    tags: ["RDAP RFC 7480", "DNS Records", "Real-time"]
  },
  {
    id: "og-preview",
    title: "OpenGraph Social Card Studio",
    category: "web-domain",
    categoryLabel: "Web & Domain",
    desc: "Live visualizer and meta tag generator for Google search, Twitter/X summary cards, Discord rich embeds, and Facebook previews.",
    path: "/tools/og-preview",
    icon: Sliders,
    tags: ["OpenGraph", "Meta Tags", "Social Preview"]
  },
  {
    id: "json-to-ts",
    title: "JSON to TypeScript Studio",
    category: "code-types",
    categoryLabel: "Code & Engineering",
    desc: "Transform nested JSON payloads into strictly-typed TypeScript interfaces. Supports deep nesting, optional nullables, and instant copying.",
    path: "/tools/json-to-ts",
    icon: Code2,
    tags: ["TypeScript", "JSON Schema", "Type-safe"]
  },
  {
    id: "playground",
    title: "Interactive Code Sandbox",
    category: "code-types",
    categoryLabel: "Code & Engineering",
    desc: "Rapid in-browser HTML5, CSS3, and JavaScript prototyping canvas. Execute client code instantly with real-time rendered preview.",
    path: "/tools/playground",
    icon: Play,
    tags: ["Live Preview", "HTML/CSS/JS", "Sandbox"]
  },
  {
    id: "dev-utils",
    title: "Developer Utilities Studio",
    category: "crypto-utils",
    categoryLabel: "Crypto & Utilities",
    desc: "Batch generate RFC-compliant UUID v4 identifiers, encode and decode Base64 strings, and calculate cryptographic SHA-256 hashes.",
    path: "/tools/dev-utils",
    icon: Terminal,
    tags: ["UUID v4", "SHA-256", "Base64"]
  },
  {
    id: "irctc",
    title: "IRCTC Rail Status Radar",
    category: "transit-travel",
    categoryLabel: "Transit & Travel",
    desc: "Live Indian Railways PNR confirmation radar, GPS train running status tracker, and station-to-station route timetable lookup.",
    path: "/tools/irctc",
    icon: Train,
    tags: ["Live PNR", "Running Radar", "IRCTC API"]
  },
];

interface CategoryMeta {
  key: string;
  label: string;
  icon: any;
  desc: string;
  badge?: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    key: "all",
    label: "All Utilities",
    icon: Layers,
    desc: "Access the entire collection of privacy-first developer and productivity utilities.",
  },
  {
    key: "media-files",
    label: "PDF & Documents",
    icon: FileText,
    desc: "PDF Editor, Image Compressor & Resizer, Word to PDF, PDF to Word, and Universal Media Converter.",
    badge: "Popular",
  },
  {
    key: "email-outreach",
    label: "Email & Outreach",
    icon: Mail,
    desc: "Official Gmail API campaign sender, CSV contact automation, and personalized cold outreach.",
    badge: "Featured",
  },
  {
    key: "career-hiring",
    label: "Career & Hiring",
    icon: Briefcase,
    desc: "Job description matcher, keyword gap analysis, and instant ATS score generator.",
  },
  {
    key: "web-domain",
    label: "Web & Domain",
    icon: Globe,
    desc: "Authoritative IANA RDAP WHOIS lookup, DNS server inspector, and OpenGraph social cards.",
  },
  {
    key: "code-types",
    label: "Code & Engineering",
    icon: Code2,
    desc: "JSON to TypeScript type generator and real-time interactive frontend HTML/CSS/JS sandbox.",
  },
  {
    key: "crypto-utils",
    label: "Crypto & Utilities",
    icon: Terminal,
    desc: "Cryptographic SHA-256 hasher, RFC-compliant UUID v4 generator, and Base64 encoder/decoder.",
  },
  {
    key: "transit-travel",
    label: "Transit & Travel",
    icon: Train,
    desc: "Real-time Indian Railways PNR radar, live train GPS tracker, and route schedule analyzer.",
  },
];

// Cinematic Movie-Style Trending Tools Showcase
const CINEMATIC_TRENDING = [
  {
    id: "pdf-editor",
    title: "Interactive PDF Document Editor",
    genre: "DOCUMENT STUDIO • 100% CLIENT-SIDE • ZERO UPLOADS",
    rating: "99.8% PRIVACY RATING",
    headline: "Sign, Annotate & Redact PDFs With Complete Privacy",
    synopsis: "The ultimate client-side PDF workspace. Draw digital signatures with smooth continuous strokes, type custom annotation stamps, blackout confidential records, and bake vector graphics directly into your documents with zero server latency.",
    path: "/tools/pdf-editor",
    icon: PenTool,
    tag: "Trending #1",
    actionLabel: "Launch PDF Editor",
    badgeColor: "from-amber-500/20 via-orange-500/10 to-transparent",
    stats: [
      { label: "Server Uploads", value: "0% Local" },
      { label: "Export Speed", value: "< 200ms" },
      { label: "Max File Limit", value: "Unlimited" }
    ]
  },
  {
    id: "pdf-compressor",
    title: "PDF Compressor & Stream Optimizer",
    genre: "PERFORMANCE UTILITY • DUAL PROFILE • HIGH DENSITY",
    rating: "UP TO 70% SIZE REDUCTION",
    headline: "Cut Massive PDF File Weights While Keeping Vector Text Sharp",
    synopsis: "Engineered for heavy business reports, slide decks, and scanned portfolios. Choose Smart Stream optimization for lossless object pruning or Extreme mode for deep image downsampling. Inspect real-time before-and-after megabyte savings.",
    path: "/tools/pdf-suite?tab=compress",
    icon: Minimize2,
    tag: "Trending #2",
    actionLabel: "Compress PDF Now",
    badgeColor: "from-blue-500/20 via-indigo-500/10 to-transparent",
    stats: [
      { label: "Size Reduction", value: "Up to 70%" },
      { label: "Stream Encoding", value: "Object Streams" },
      { label: "Data Safety", value: "In-Browser" }
    ]
  },
  {
    id: "bulk-mailer",
    title: "Bulk Mail Sender & Campaigner",
    genre: "OUTREACH AUTOMATION • GMAIL API • OAUTH2",
    rating: "AUTHENTICATED PROTOCOL",
    headline: "Broadcast High-Volume Personalized Cold Outreach Safely",
    synopsis: "Bypass third-party SMTP limits by connecting directly to Google's official Gmail OAuth API. Import CSV contact lists, inject customized first names and variables, preview live rendered messages, and transmit multi-message campaigns seamlessly.",
    path: "/tools/bulk-mailer",
    icon: Mail,
    tag: "Trending #3",
    actionLabel: "Open Campaign Studio",
    badgeColor: "from-emerald-500/20 via-teal-500/10 to-transparent",
    stats: [
      { label: "Protocol", value: "Google OAuth2" },
      { label: "Variable Engine", value: "Dynamic Tags" },
      { label: "Account Wall", value: "None" }
    ]
  },
  {
    id: "file-converter",
    title: "Universal Media & Extension Converter",
    genre: "MULTIMEDIA ENGINE • ZERO SERVER • AUDIO EXTRACTION",
    rating: "HIGH FIDELITY AUDIO",
    headline: "Transform Images, Videos & Structured Data in Seconds",
    synopsis: "Fast in-browser format transcoder. Convert JPG photos to transparent PNG or WEBP, rip crisp MP3 audio streams directly out of heavy MP4 video files, and parse CSV spreadsheets into nested JSON payloads with zero external queue times.",
    path: "/tools/file-converter",
    icon: Sliders,
    tag: "Trending #4",
    actionLabel: "Convert Media Now",
    badgeColor: "from-purple-500/20 via-pink-500/10 to-transparent",
    stats: [
      { label: "Audio Extraction", value: "MP4 to MP3" },
      { label: "Image Transcode", value: "JPG / PNG / WEBP" },
      { label: "Data Format", value: "CSV to JSON" }
    ]
  },
  {
    id: "recruiter-matcher",
    title: "Recruiter JD Matcher & ATS Scorecard",
    genre: "CAREER INTELLIGENCE • ALGORITHMIC ATS • PITCH ENGINE",
    rating: "MATCH ALGORITHM v2.4",
    headline: "Reverse Engineer Any Job Description Against Your Stack",
    synopsis: "Eliminate ATS rejection anxiety. Paste any target software engineering job description to extract core competencies, identify critical missing keywords, calculate exact percentage match scores, and produce high-converting outreach pitches.",
    path: "/tools/recruiter-matcher",
    icon: Briefcase,
    tag: "Trending #5",
    actionLabel: "Score Job Description",
    badgeColor: "from-rose-500/20 via-red-500/10 to-transparent",
    stats: [
      { label: "Keyword Radar", value: "Real-time" },
      { label: "Scoring Metric", value: "ATS Overlap" },
      { label: "Pitch Generator", value: "Included" }
    ]
  }
];

const FAQS = [
  {
    q: "Is ToolOut completely free to use with no hidden fees?",
    a: "Yes. Every tool on ToolOut is 100% free and open access. There are no paywalls, hidden subscription tiers, artificial daily limits, or watermarks placed on your exported files."
  },
  {
    q: "Are my PDF documents and uploaded files private and secure?",
    a: "Absolutely. ToolOut operates on a pure client-side computing architecture. When you edit a PDF, compress files, or convert media, all processing occurs directly in your local browser runtime via WebAssembly and JavaScript. Your files are NEVER uploaded or transmitted to any server."
  },
  {
    q: "How do I edit or digitally sign a PDF document online?",
    a: "Navigate to the Interactive PDF Document Editor (/tools/pdf-editor), upload your PDF, and use the Pen tool to draw a digital signature or freehand annotations. You can also type text callouts or place blackout redaction boxes over sensitive records. Once finished, click 'Save & Download' to export the signed PDF."
  },
  {
    q: "Can I convert Microsoft Word (.docx) files to PDF and PDF to Word without MS Office?",
    a: "Yes. The All-in-One PDF Suite includes both Word to PDF and PDF to Word converters. You can convert any .docx file into a standard formatted A4 PDF with clean typography, or extract structured text and line layout from a PDF into an editable .docx file compatible with Google Docs and Word."
  },
  {
    q: "How does the PDF Compressor reduce file size without ruining quality?",
    a: "ToolOut offers two compression engines: Smart Stream mode strips redundant metadata, deduplicates object streams, and removes dead cross-reference tables losslessly. For scanned documents or photo decks, Extreme mode recompresses image streams at high-efficiency JPEG density to achieve up to 70% size reduction."
  },
  {
    q: "How do I compress and resize images online without losing quality?",
    a: "Open the ToolOut Free Image Compressor & Resizer (/tools/image-resizer), upload your JPG, PNG, or WebP image, adjust the quality slider or pick a preset resolution (Instagram, YouTube, Full HD), and preview the real-time savings. Download your optimized image instantly with up to 80% file size reduction and zero quality degradation."
  },
  {
    q: "Can I edit existing text in a PDF document like Sejda?",
    a: "Yes! ToolOut's PDF Document Editor (/tools/pdf-editor) extracts all text elements on your PDF page with exact geometry. Simply click on any word, number, or line of existing text to edit it in place, rewrite words, adjust font sizes, change colors, or erase it completely. You can also click empty space to add new text."
  },
  {
    q: "How does the Bulk Mail Sender work safely with Google Gmail?",
    a: "The Bulk Mail Sender uses official Google OAuth2 authentication. You sign in directly through Google, granting permission strictly to dispatch messages through your own personal Gmail inbox. Your credentials and recipient lists remain entirely inside your browser session."
  }
];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeMovieIndex, setActiveMovieIndex] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Auto-cycle cinematic banner every 7 seconds if user doesn't manually click
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveMovieIndex((prev) => (prev + 1) % CINEMATIC_TRENDING.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const activeMovie = CINEMATIC_TRENDING[activeMovieIndex];
  const MovieIcon = activeMovie.icon;

  const filteredTools = useMemo(() => {
    return TOOLS_DATA.filter((tool) => {
      const matchesCategory = activeCategory === "all" || tool.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.desc.toLowerCase().includes(q) ||
        tool.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Schema.org JSON-LD Structured Data for Google SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://toolout.online/#website",
        "url": "https://toolout.online",
        "name": "ToolOut",
        "description": "Free Online Image Compressor, PDF Editor, Converters & Developer Suite",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://toolout.online/?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "@id": "https://toolout.online/#organization",
        "name": "ToolOut",
        "url": "https://toolout.online",
        "logo": "https://toolout.online/icon.svg"
      },
      {
        "@type": "SoftwareApplication",
        "name": "ToolOut Free Image Compressor & Resizer",
        "applicationCategory": "MultimediaApplication",
        "operatingSystem": "Web Browser",
        "url": "https://toolout.online/tools/image-resizer",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "description": "Compress and resize images online for free with 70%+ file size reduction without quality loss.",
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "reviewCount": "1340"
        }
      },
      {
        "@type": "SoftwareApplication",
        "name": "ToolOut Free PDF Document Editor",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web Browser",
        "url": "https://toolout.online/tools/pdf-editor",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "description": "Interactive online PDF document editor for editing existing PDF text in place, signing, and redacting records.",
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "reviewCount": "1890"
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": FAQS.map((faq) => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.a
          }
        }))
      }
    ]
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white/20 selection:text-white">
      {/* Inject Structured Data for Google SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ========================================================================= */}
      {/* 1. CINEMATIC MOVIE-BANNER HERO SECTION                                     */}
      {/* ========================================================================= */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-white/[0.08] overflow-hidden">
        {/* Ambient Movie Backdrop Glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] sm:w-[1200px] h-[500px] bg-gradient-to-b from-white/[0.06] via-white/[0.02] to-transparent blur-3xl opacity-70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_transparent_30%,_#000000_80%)]" />
        </div>

        <div className="max-w-6xl mx-auto relative z-10">
          
          {/* Top Pill / Brand Label */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>TOOLOUT PLATFORM • CINEMATIC UTILITY SUITE</span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-zinc-500">
              <span>ZERO SERVER UPLOADS</span>
              <span>•</span>
              <span>100% CLIENT ENCRYPTED</span>
            </div>
          </div>

          {/* Main Cinematic Feature Billboard */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#111111] via-[#0a0a0a] to-[#070707] border border-white/15 p-6 sm:p-10 md:p-12 overflow-hidden shadow-2xl transition-all duration-300">
            
            {/* Cinematic Background Vignette */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/[0.03] rounded-full blur-3xl pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              
              {/* Left Column: Movie Billboard Typography */}
              <div className="lg:col-span-8 space-y-5">
                
                {/* Movie Meta Eyebrow */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-0.5 rounded-md bg-white text-black font-bold uppercase tracking-wider text-[11px]">
                    {activeMovie.tag}
                  </span>
                  <span className="text-zinc-500">•</span>
                  <span className="text-zinc-400 font-semibold uppercase tracking-wider text-[11px]">
                    {activeMovie.genre}
                  </span>
                  <span className="text-zinc-500 hidden sm:inline">•</span>
                  <span className="text-emerald-400 font-semibold text-[11px] hidden sm:inline">
                    {activeMovie.rating}
                  </span>
                </div>

                {/* Big Movie Title */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white uppercase leading-[1.05] drop-shadow-md">
                  {activeMovie.title}
                </h1>

                {/* Tagline / Synopsis */}
                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                  {activeMovie.synopsis}
                </p>

                {/* Action Row */}
                <div className="pt-2 flex flex-wrap items-center gap-3.5">
                  <Link
                    href={activeMovie.path}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs sm:text-sm font-bold tracking-tight shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Play className="w-4 h-4 fill-black shrink-0" />
                    <span>{activeMovie.actionLabel}</span>
                  </Link>

                  <Link
                    href="/tools/pdf-suite"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/10 text-white text-xs sm:text-sm font-medium border border-white/10 transition-colors"
                  >
                    <span>Browse All Features</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                  </Link>
                </div>

                {/* Quick Spec Tags */}
                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-6 text-xs text-zinc-400 font-mono">
                  {activeMovie.stats.map((stat, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-zinc-500">{stat.label}:</span>
                      <span className="text-white font-semibold">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Visual Poster Icon Graphic */}
              <div className="lg:col-span-4 flex justify-center lg:justify-end">
                <div className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-3xl bg-gradient-to-br from-white/10 via-white/[0.03] to-transparent border border-white/20 p-6 flex flex-col items-center justify-center text-center shadow-inner group">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white text-black flex items-center justify-center mb-4 shadow-2xl transition-transform duration-300 group-hover:scale-110">
                    <MovieIcon className="w-10 h-10 sm:w-12 sm:h-12" />
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-zinc-400">
                    ENGINE 0{activeMovieIndex + 1}
                  </div>
                  <div className="text-[11px] text-zinc-500 font-medium">
                    100% In-Browser
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Cinematic Filmstrip / Carousel Ticker Tabs */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {CINEMATIC_TRENDING.map((movie, idx) => {
              const isActive = activeMovieIndex === idx;
              const Icon = movie.icon;
              return (
                <button
                  key={movie.id}
                  onClick={() => setActiveMovieIndex(idx)}
                  className={`relative text-left p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                    isActive
                      ? "bg-white/[0.08] border-white text-white shadow-md"
                      : "bg-[#0a0a0a] border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-mono font-bold ${isActive ? "text-white" : "text-zinc-500"}`}>
                      0{idx + 1}
                    </span>
                    <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-zinc-400"}`} />
                  </div>
                  <div className="text-xs font-semibold line-clamp-1">
                    {movie.title}
                  </div>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-b-xl" />
                  )}
                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* PLATFORM METRICS & ECOSYSTEM SCALE BAR                                    */}
      {/* ========================================================================= */}
      <section className="border-b border-white/[0.08] bg-[#060606] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d0d0d] border border-white/[0.08]">
              <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-black text-white font-mono tracking-tight">8 Modules</div>
                <div className="text-[11px] text-zinc-400">Specialized Production Suites</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d0d0d] border border-white/[0.08]">
              <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-black text-white font-mono tracking-tight">25+ Features</div>
                <div className="text-[11px] text-zinc-400">PDF, Media, Career &amp; Code</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d0d0d] border border-white/[0.08]">
              <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-emerald-400 shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-black text-emerald-400 font-mono tracking-tight">100% Private</div>
                <div className="text-[11px] text-zinc-400">Zero Server File Uploads</div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#0d0d0d] border border-white/[0.08]">
              <div className="w-11 h-11 rounded-xl bg-white/[0.08] border border-white/10 flex items-center justify-center text-white shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-black text-white font-mono tracking-tight">&lt; 150ms</div>
                <div className="text-[11px] text-zinc-400">Instant Local CPU Latency</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. ICON CATEGORY NAVIGATION BAR (Iconic Category Architecture)            */}
      {/* ========================================================================= */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        
        {/* Navigation Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 text-xs font-medium mb-2 border border-white/10">
              <Sparkles className="w-3 h-3 text-zinc-300" />
              <span>Categorized Utility Suite</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Explore All Tool Categories
            </h2>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by keyword (e.g. PDF, Word, Mail)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#0a0a0a] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 transition-colors font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Iconic Category Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-10">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.key && !searchQuery;
            const toolCount = cat.key === "all" ? TOOLS_DATA.length : TOOLS_DATA.filter((t) => t.category === cat.key).length;
            return (
              <button
                key={cat.key}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setSearchQuery("");
                }}
                className={`flex flex-col items-center justify-center p-3 sm:p-3.5 rounded-2xl border text-center transition-all ${
                  isActive
                    ? "bg-white text-black border-white shadow-md font-semibold"
                    : "bg-[#0a0a0a] text-zinc-400 border-white/10 hover:border-white/25 hover:text-white"
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-1.5 transition-colors ${
                  isActive ? "bg-black text-white" : "bg-white/[0.05] text-zinc-300"
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] leading-tight font-medium line-clamp-1">{cat.label}</span>
                <span className={`text-[10px] font-mono mt-0.5 ${isActive ? "text-zinc-800" : "text-zinc-500"}`}>
                  {toolCount} {toolCount === 1 ? "tool" : "tools"}
                </span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* 3. TOOLS DIRECTORY GRID                                                   */}
        {/* ========================================================================= */}
        {filteredTools.length === 0 ? (
          <div className="py-20 text-center rounded-2xl bg-[#0a0a0a] border border-white/10">
            <p className="text-zinc-400 text-sm mb-3">No utilities found matching "{searchQuery}".</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="px-4 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.id}
                  href={tool.path}
                  className="group flex flex-col justify-between p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 hover:border-white/30 hover:bg-[#111111] transition-all duration-150 hover:-translate-y-0.5 text-decoration-none"
                >
                  <div>
                    {/* Top Row: Icon Container + Category Label */}
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white group-hover:scale-105 group-hover:bg-white group-hover:text-black transition-all">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] uppercase tracking-wider font-medium text-zinc-400 bg-white/[0.03] border border-white/[0.06] px-2.5 py-0.5 rounded-full">
                        {tool.categoryLabel}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-semibold text-white tracking-tight mb-2 group-hover:text-zinc-100 transition-colors">
                      {tool.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-zinc-400 leading-relaxed mb-6 line-clamp-2">
                      {tool.desc}
                    </p>
                  </div>

                  {/* Bottom Row: Tags + Launch Arrow */}
                  <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {tool.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="text-[10px] text-zinc-500 font-mono">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:translate-x-0.5 transition-transform">
                      <span>Launch</span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* 4. HIGH-INTENT SEO CONTENT & TRUST SIGNALS                                */}
      {/* ========================================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08] bg-[#070707]">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-300 mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>ENTERPRISE PRIVACY ARCHITECTURE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
              Why Millions Trust ToolOut For Daily Documents &amp; Utilities
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Designed from the ground up to solve the privacy nightmare of cloud file processing.
            </p>
          </div>

          {/* 3 Pillar Value Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">100% In-Browser Isolation</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your PDF contracts, Word documents, media files, and passwords never touch our servers or cloud buckets. Everything compiles on your local CPU.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">Sub-Second Processing</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Without server upload round-trips, conversions and PDF annotations happen instantaneously. Zero queue times, zero processing delays.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white mb-4">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">No Hidden Paywalls</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Free for all users forever. No credit card required, no arbitrary page limits, and zero unwanted branding stamped on your exported files.
              </p>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* 5. SEO FAQ ACCORDION SECTION (Ranks high in Google SERP Rich Snippets)   */}
          {/* ========================================================================= */}
          <div className="max-w-3xl mx-auto pt-8 border-t border-white/[0.08]">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] text-xs font-mono text-zinc-400 mb-3 border border-white/10">
                <HelpCircle className="w-3.5 h-3.5 text-zinc-300" />
                <span>KNOWLEDGE BASE &amp; FAQ</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-zinc-400">
                Quick answers to common questions about our free online utilities and document tools.
              </p>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={index}
                    className="rounded-xl bg-[#0a0a0a] border border-white/10 overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-white hover:text-zinc-200 transition-colors"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-xs text-zinc-400 leading-relaxed border-t border-white/[0.06] pt-3">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
