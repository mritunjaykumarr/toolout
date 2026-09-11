"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Globe, Code2, Terminal, Train,
  Play, ArrowRight, Search, Mail,
  Briefcase, Check, Sliders, FileText, PenTool,
  Minimize2, FileEdit, Sparkles, X,
  ShieldCheck, Zap, Lock, ChevronDown, ChevronUp, Layers, HelpCircle, Flame,
  QrCode, FileJson, KeyRound, SplitSquareVertical, Type, Receipt, Video
} from "lucide-react";
import ToolCard, { type ToolItemData } from "@/components/ToolCard";
import AdSlot from "@/components/AdSlot";

const TOOLS_DATA: ToolItemData[] = [
  {
    id: "qr-code-generator",
    title: "Custom QR Code Studio & Vector Maker",
    category: "media-files",
    categoryLabel: "Media & Graphics",
    desc: "Generate high-resolution custom QR codes for websites, Wi-Fi keys, vCards, and emails. Upload logos, customize dot colors, and export crisp SVG or PNG vectors with 0 server uploads.",
    path: "/tools/qr-code-generator",
    icon: QrCode,
    tags: ["QR Code Generator", "QR Maker", "WiFi QR", "vCard QR", "Custom QR", "SVG QR", "QR with logo", "Free QR"],
    badge: "Trending",
    isTrending: true
  },
  {
    id: "resume-builder",
    title: "ATS Friendly Resume Builder",
    category: "career-hiring",
    categoryLabel: "Career & Hiring",
    desc: "Build a job-winning, recruiter-approved resume engineered to pass Workday, Greenhouse, Taleo, and Lever applicant tracking systems. AI bullet generator, live ATS score meter, and clean vector PDF export.",
    path: "/tools/resume-builder",
    icon: Sparkles,
    tags: [
      "ATS Resume Builder",
      "Resume Builder",
      "Resume Maker",
      "Resume Buildrr",
      "Resume Buildr",
      "CV Builder",
      "CV Maker",
      "Resume Buider",
      "Harvard Template",
      "Free PDF Export",
      "Workday ATS",
      "Greenhouse ATS",
      "AI Resume Writer",
      "Job Application",
      "Free Resume Maker Online No Sign Up",
      "ATS Friendly Resume",
      "buildrr",
      "buider",
      "resum",
      "cv"
    ],
    badge: "Trending",
    isTrending: true
  },
  {
    id: "terabox-downloader",
    title: "Free TeraBox Downloader & Video Player",
    category: "media-files",
    categoryLabel: "Media & Streaming",
    desc: "Bypass the TeraBox mobile/desktop app requirement. Stream HD videos directly in your browser, generate uncapped direct download links, and accelerate downloads via IDM or cURL.",
    path: "/tools/terabox-downloader",
    icon: Video,
    tags: [
      "TeraBox Downloader",
      "TeraBox Direct Link",
      "TeraBox Video Player",
      "Download TeraBox Without App",
      "TeraBox Bypass",
      "1024Tera Downloader",
      "TeraShare Downloader",
      "TeraBox IDM",
      "terabox",
      "teraboxx",
      "1024tera",
      "terashare"
    ],
    badge: "Trending",
    isTrending: true
  },
  {
    id: "pdf-editor",
    title: "Interactive PDF Document Editor",
    category: "media-files",
    categoryLabel: "PDF & Documents",
    desc: "Directly edit PDF pages in browser: annotate text, draw freehand signatures, blackout/whiteout redaction boxes, and export signed PDFs with zero server uploads.",
    path: "/tools/pdf-editor",
    icon: PenTool,
    tags: ["PDF Editor", "Sign PDF", "Redact", "Annotate"],
    badge: "Popular",
    isTrending: true
  },
  {
    id: "image-resizer",
    title: "Image Compressor & Resizer Studio",
    category: "media-files",
    categoryLabel: "Media & Graphics",
    desc: "Shrink image weight up to 90%, resize to exact pixel dimensions, and convert between JPG, PNG, and WebP with zero server uploads.",
    path: "/tools/image-resizer",
    icon: Minimize2,
    tags: ["Image Compressor", "Image Resizer", "WebP", "Crop Scale"],
    badge: "Popular",
    isTrending: true
  },
  {
    id: "word-counter",
    title: "Online Word Counter & Text Studio",
    category: "text-content",
    categoryLabel: "Text & Content",
    desc: "Real-time word count, character count with/without spaces, sentences, reading and speaking duration, and keyword density frequency meter.",
    path: "/tools/word-counter",
    icon: Type,
    tags: ["Word Counter", "Character Counter", "Reading Time", "Keyword Density", "Word Count", "Text Counter"],
    badge: "Trending",
    isTrending: true
  },
  {
    id: "invoice-generator",
    title: "Free Online Invoice & Receipt Generator",
    category: "business-finance",
    categoryLabel: "Business & Billing",
    desc: "Create professional client invoices with itemized billing, multi-currency support, automated tax calculations, and instant vector PDF export.",
    path: "/tools/invoice-generator",
    icon: Receipt,
    tags: ["Invoice Generator", "Free Invoice Maker", "Receipt Generator", "Freelance Invoice", "PDF Invoice", "Billing"],
    badge: "Featured",
    isTrending: true
  },
  {
    id: "diff-checker",
    title: "Online Diff Checker & Text Comparator",
    category: "code-types",
    categoryLabel: "Code & Engineering",
    desc: "Compare two text documents or code files side-by-side. Highlight deletions, additions, and inline differences with zero server uploads.",
    path: "/tools/diff-checker",
    icon: SplitSquareVertical,
    tags: ["Diff Checker", "Text Compare", "Code Diff", "Compare Texts", "LCS Diff", "Merge Compare"],
    badge: "Popular",
    isTrending: true
  },
  {
    id: "password-generator",
    title: "Ultra-Secure Password & Passphrase Generator",
    category: "crypto-utils",
    categoryLabel: "Crypto & Utilities",
    desc: "Generate cryptographically secure passwords and memorable Diceware passphrases with entropy meters and zero network transmission via Web Crypto CSPRNG.",
    path: "/tools/password-generator",
    icon: KeyRound,
    tags: ["Password Generator", "Random Password", "Strong Password", "Passphrase Generator", "Diceware", "Secure Key"],
    badge: "Featured"
  },
  {
    id: "case-converter",
    title: "Case Converter & Code Casing Formatter",
    category: "text-content",
    categoryLabel: "Text & Content",
    desc: "Transform text between Sentence case, UPPERCASE, lowercase, Title Case, camelCase, PascalCase, snake_case, and kebab-case with 1-click clipboard export.",
    path: "/tools/case-converter",
    icon: Type,
    tags: ["Case Converter", "Title Case", "Uppercase", "Lowercase", "camelCase", "snake_case", "kebab-case"],
    badge: "Popular"
  },
  {
    id: "json-formatter",
    title: "JSON Formatter, Validator & Beautifier",
    category: "code-types",
    categoryLabel: "Code & Engineering",
    desc: "Validate JSON syntax in real-time, pinpoint parse errors with line numbers, format with custom indentation, minify payloads, or explore with a collapsible tree view.",
    path: "/tools/json-formatter",
    icon: FileJson,
    tags: ["JSON Formatter", "JSON Validator", "JSON Beautifier", "Minify JSON", "JSON Tree", "JSON Lint"],
    badge: "Popular"
  },
  {
    id: "recruiter-matcher",
    title: "Recruiter JD Matcher & ATS Scorecard",
    category: "career-hiring",
    categoryLabel: "Career & Hiring",
    desc: "Evaluate any tech job description against required technical competencies. Instant ATS score calculation, skill overlap, and pitch generation.",
    path: "/tools/recruiter-matcher",
    icon: Briefcase,
    tags: ["ATS Scorecard", "JD Matcher", "Cover Letter", "Resume Matcher"],
    badge: "Featured",
    isTrending: true
  },
  {
    id: "word-to-pdf",
    title: "Word to PDF Document Converter",
    category: "media-files",
    categoryLabel: "PDF & Documents",
    desc: "Convert Microsoft Word documents (.docx) into clean, standard A4 PDF files with automated typography wrapping and pagination.",
    path: "/tools/pdf-suite?tab=word-to-pdf",
    icon: FileText,
    tags: [".docx to .pdf", "Word to PDF", "Document Converter"],
    badge: "Featured",
    isTrending: true
  },
  {
    id: "pdf-to-word",
    title: "PDF to Word (.docx) Converter",
    category: "media-files",
    categoryLabel: "PDF & Documents",
    desc: "Extract text structure, layout lines, and page breaks from PDF documents and compile into an editable Microsoft Word (.docx) file.",
    path: "/tools/pdf-suite?tab=pdf-to-word",
    icon: FileEdit,
    tags: [".pdf to .docx", "PDF to Word", "Editable Word"]
  },
  {
    id: "pdf-compressor",
    title: "PDF Compressor & Optimizer",
    category: "media-files",
    categoryLabel: "PDF & Documents",
    desc: "Shrink PDF byte size with smart stream optimization or aggressive JPEG downscale for heavy scans. Up to 70% reduction with zero server uploads.",
    path: "/tools/pdf-suite?tab=compress",
    icon: Minimize2,
    tags: ["Compress PDF", "Reduce Size", "Optimize", "PDF Shrink"],
    badge: "Popular"
  },
  {
    id: "pdf-suite",
    title: "All-in-One PDF Cloud Suite",
    category: "media-files",
    categoryLabel: "PDF & Documents",
    desc: "Complete PDF operations toolkit: Merge multiple PDFs, Split/Extract pages, Compress PDF, Word to PDF, PDF to Word, convert Images to PDF, Rotate, Watermark, and Number pages.",
    path: "/tools/pdf-suite",
    icon: FileText,
    tags: ["Merge PDF", "Split PDF", "Compress PDF", "Watermark"]
  },
  {
    id: "file-converter",
    title: "Universal File Extension & Media Converter",
    category: "media-files",
    categoryLabel: "Media & Graphics",
    desc: "Convert JPG to PNG, PNG to JPG, WEBP, extract MP4 video to MP3 audio, and transform CSV to JSON 100% locally in your browser with zero server uploads.",
    path: "/tools/file-converter",
    icon: Sliders,
    tags: ["JPG to PNG", "MP4 to MP3", "Audio Extractor", "WEBP"],
    badge: "Popular",
    isTrending: true
  },
  {
    id: "bulk-mailer",
    title: "Bulk Mail Sender & Campaign Suite",
    category: "email-outreach",
    categoryLabel: "Email & Outreach",
    desc: "Broadcast personalized multi-contact cold emails, dynamic variables, and custom campaigns directly via official Google Gmail OAuth API.",
    path: "/tools/bulk-mailer",
    icon: Mail,
    tags: ["Gmail API", "CSV Automation", "OAuth2"],
    badge: "Featured",
    isTrending: true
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
  badgeColor: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    key: "all",
    label: "All Tools",
    icon: Layers,
    desc: "Access the entire collection of privacy-first online tools.",
    badgeColor: "text-white bg-white/10",
  },
  {
    key: "trending",
    label: "🔥 Trending",
    icon: Flame,
    desc: "Top viral and most-used tools: QR Code Studio, ATS Resume Builder, TeraBox Direct Downloader, PDF Editor, Image Compressor, Word Counter, Invoice Maker.",
    badgeColor: "text-amber-400 bg-amber-500/10",
  },
  {
    key: "text-content",
    label: "Text & Content",
    icon: Type,
    desc: "Word & character counter, Case converter, reading speed meters, and keyword frequency analyzer.",
    badgeColor: "text-purple-400 bg-purple-500/10",
  },
  {
    key: "business-finance",
    label: "Business & Billing",
    icon: Receipt,
    desc: "Professional vector PDF invoices, client billing, itemized receipts, and tax calculations.",
    badgeColor: "text-amber-400 bg-amber-500/10",
  },
  {
    key: "career-hiring",
    label: "Career & Hiring",
    icon: Briefcase,
    desc: "AI Resume Builder, Job description matcher, keyword gap analysis, and instant ATS score generator.",
    badgeColor: "text-emerald-400 bg-emerald-500/10",
  },
  {
    key: "media-files",
    label: "PDF & Documents",
    icon: FileText,
    desc: "PDF Editor, Image Compressor & Resizer, Word to PDF, PDF to Word, and Media Converter.",
    badgeColor: "text-rose-400 bg-rose-500/10",
  },
  {
    key: "email-outreach",
    label: "Email & Outreach",
    icon: Mail,
    desc: "Official Gmail API campaign sender, CSV contact automation, and personalized cold outreach.",
    badgeColor: "text-cyan-400 bg-cyan-500/10",
  },
  {
    key: "web-domain",
    label: "Web & Domain",
    icon: Globe,
    desc: "Authoritative IANA RDAP WHOIS lookup, DNS server inspector, and OpenGraph cards.",
    badgeColor: "text-emerald-400 bg-emerald-500/10",
  },
  {
    key: "code-types",
    label: "Code & Dev",
    icon: Code2,
    desc: "JSON to TypeScript type generator and real-time interactive frontend sandbox.",
    badgeColor: "text-indigo-400 bg-indigo-500/10",
  },
  {
    key: "crypto-utils",
    label: "Crypto & Utilities",
    icon: Terminal,
    desc: "Cryptographic SHA-256 hasher, RFC UUID v4 generator, and Base64 transcoder.",
    badgeColor: "text-sky-400 bg-sky-500/10",
  },
  {
    key: "transit-travel",
    label: "Transit & Travel",
    icon: Train,
    desc: "Real-time Indian Railways PNR radar, live train GPS tracker, and route schedule analyzer.",
    badgeColor: "text-orange-400 bg-orange-500/10",
  },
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
    a: "Navigate to the Interactive PDF Document Editor (/tools/pdf-editor), upload your PDF, and use the Pen tool to draw a digital signature or freehand annotations. You can also type text callouts or place blackout redaction boxes over sensitive records. Once finished, click 'Apply Changes & Download' to export the signed PDF."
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
    q: "Can I edit existing text directly in a PDF document?",
    a: "Yes! ToolOut's PDF Document Editor (/tools/pdf-editor) extracts all text elements on your PDF page with exact geometry. Simply click on any word, number, or line of existing text to edit it in place, rewrite words, adjust font sizes, change colors, or erase it completely. You can also click empty space to add new text."
  },
  {
    q: "How does the Bulk Mail Sender work safely with Google Gmail?",
    a: "The Bulk Mail Sender uses official Google OAuth2 authentication. You sign in directly through Google, granting permission strictly to dispatch messages through your own personal Gmail inbox. Your credentials and recipient lists remain entirely inside your browser session."
  }
];

function HomeContent() {
  const searchParams = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Sync search query from URL parameter if present
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setSearchQuery(q);
      const element = document.getElementById("tools-directory");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [searchParams]);

  const filteredTools = useMemo(() => {
    return TOOLS_DATA.filter((tool) => {
      const matchesCategory =
        activeCategory === "all" ||
        (activeCategory === "trending" ? !!tool.isTrending : tool.category === activeCategory);

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const toolSearchString = [
        tool.title,
        tool.desc,
        tool.id,
        tool.categoryLabel,
        ...(tool.tags || []),
      ].join(" ").toLowerCase();

      // Direct full string match
      if (toolSearchString.includes(q)) return matchesCategory;

      // Tokenized word matching with typo resilience
      const queryWords = q.split(/\s+/).filter((w) => w.length > 1);
      const matchesTokens = queryWords.some((word) => {
        if (toolSearchString.includes(word)) return true;
        // Typo tolerance: "buider" -> "builder", "resum" -> "resume", "cv" -> "resume"
        if (word.startsWith("buid") || word.includes("buid") || word.startsWith("build") || word.includes("buildr")) {
          return tool.id.includes("builder");
        }
        if (word.startsWith("resum") || word.includes("resum") || word === "cv" || word === "curriculum") {
          return tool.id.includes("resume") || tool.category === "career-hiring";
        }
        if (word.startsWith("compres") || word.includes("shrink") || word.includes("resiz")) {
          return tool.id.includes("compress") || tool.id.includes("resizer");
        }
        if (word.startsWith("edit") || word.includes("annotat") || word.includes("sign")) {
          return tool.id.includes("editor");
        }
        if (word.startsWith("qr") || word.includes("barcode")) {
          return tool.id.includes("qr");
        }
        if (word.startsWith("invoic") || word.startsWith("receipt") || word.startsWith("bill")) {
          return tool.id.includes("invoice");
        }
        if (word.startsWith("diff") || word.startsWith("compar")) {
          return tool.id.includes("diff");
        }
        if (word.startsWith("word") || word.startsWith("count")) {
          return tool.id.includes("word-counter") || tool.id.includes("counter");
        }
        if (word.startsWith("pass") || word.startsWith("pwd")) {
          return tool.id.includes("password");
        }
        if (word.startsWith("json") || word.startsWith("format")) {
          return tool.id.includes("json");
        }
        if (word.startsWith("tera") || word.includes("terabox") || word.includes("1024tera") || word.includes("terashare")) {
          return tool.id.includes("terabox");
        }
        return false;
      });

      return matchesCategory && matchesTokens;
    });
  }, [activeCategory, searchQuery]);

  // Schema.org JSON-LD Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://toolout.online/#website",
        "url": "https://toolout.online",
        "name": "ToolOut",
        "description": "Free Online PDF Editor, Image Compressor, Converters & Developer Suite",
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
    <div className="min-h-screen bg-[#050505] text-white selection:bg-white/20 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ========================================================================= */}
      {/* 1. VIBRANT HERO SECTION                                                   */}
      {/* ========================================================================= */}
      <section className="relative pt-12 sm:pt-16 pb-16 px-4 sm:px-6 lg:px-8 border-b border-white/[0.08] overflow-hidden">
        {/* Soft Colorful Ambient Mesh Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 left-1/4 w-[600px] h-[500px] bg-gradient-to-br from-rose-500/15 via-purple-500/10 to-transparent blur-3xl opacity-70" />
          <div className="absolute top-10 right-1/4 w-[500px] h-[450px] bg-gradient-to-bl from-cyan-500/15 via-blue-500/10 to-transparent blur-3xl opacity-60" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_transparent_30%,_#050505_85%)]" />
        </div>

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-6">
          
          {/* Top Pill / Trust Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono text-zinc-300 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-white">100% Client-Side Engine</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">Zero Server Uploads</span>
          </div>

          {/* Requested Hero Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.08] max-w-4xl mx-auto">
            All the tools you need. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-rose-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
              In one place.
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Convert, edit, compress, generate, analyze, and manage files online. High-velocity browser tools engineered with absolute data privacy and zero server latency.
          </p>

          {/* Central Hero Search Bar */}
          <div className="max-w-xl mx-auto pt-2">
            <div className="relative flex items-center shadow-2xl rounded-2xl bg-[#0c0c0e] border border-white/15 focus-within:border-white/35 focus-within:ring-2 focus-within:ring-white/10 transition-all p-1.5">
              <Search className="w-5 h-5 text-zinc-400 ml-3.5 shrink-0" />
              <input
                type="text"
                placeholder="Search tools (e.g. ATS Resume Builder, PDF Editor, Compress Image)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2.5 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white mr-1"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Popular Shortcuts Chips */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-zinc-500 font-mono text-[11px]">Popular:</span>
            {[
              { label: "ATS Resume Builder", path: "/tools/resume-builder", color: "hover:border-emerald-500/50 hover:text-emerald-300 font-semibold" },
              { label: "QR Code Studio", path: "/tools/qr-code-generator", color: "hover:border-cyan-500/50 hover:text-cyan-300 font-semibold" },
              { label: "TeraBox Downloader", path: "/tools/terabox-downloader", color: "hover:border-purple-500/50 hover:text-purple-300 font-semibold" },
              { label: "Word Counter", path: "/tools/word-counter", color: "hover:border-emerald-500/50 hover:text-emerald-300" },
              { label: "PDF Editor", path: "/tools/pdf-editor", color: "hover:border-rose-500/50 hover:text-rose-300" },
              { label: "Image Compressor", path: "/tools/image-resizer", color: "hover:border-purple-500/50 hover:text-purple-300" },
              { label: "Invoice Maker", path: "/tools/invoice-generator", color: "hover:border-amber-500/50 hover:text-amber-300" },
              { label: "Word to PDF", path: "/tools/pdf-suite?tab=word-to-pdf", color: "hover:border-blue-500/50 hover:text-blue-300" },
              { label: "Diff Checker", path: "/tools/diff-checker", color: "hover:border-indigo-500/50 hover:text-indigo-300" },
            ].map((shortcut) => (
              <Link
                key={shortcut.label}
                href={shortcut.path}
                className={`px-3 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-zinc-300 transition-colors ${shortcut.color}`}
              >
                {shortcut.label}
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* PLATFORM METRICS BAR                                                      */}
      {/* ========================================================================= */}
      <section className="border-b border-white/[0.08] bg-[#040405] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="w-9 h-9 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base font-bold text-white font-mono">16+ Tools</div>
                <div className="text-[11px] text-zinc-400">Document &amp; Media Suites</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base font-bold text-emerald-400 font-mono">0% Uploads</div>
                <div className="text-[11px] text-zinc-400">Pure In-Browser Isolation</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base font-bold text-white font-mono">&lt; 100ms</div>
                <div className="text-[11px] text-zinc-400">Local Hardware Latency</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-base font-bold text-white font-mono">100% Free</div>
                <div className="text-[11px] text-zinc-400">No Paywalls or Watermarks</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CATEGORY SELECTOR & TOOLS DIRECTORY GRID                               */}
      {/* ========================================================================= */}
      <section id="tools-directory" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        
        {/* Section Header */}
        <div id="categories" className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/[0.04] text-zinc-400 text-xs font-medium mb-2 border border-white/10">
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>Categorized Utility Suite</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Explore Online Tools
            </h2>
          </div>

          <div className="text-xs text-zinc-400 font-mono">
            Showing <strong className="text-white">{filteredTools.length}</strong> utilities
          </div>
        </div>

        {/* Category Navigation Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.key && !searchQuery;
            const toolCount =
              cat.key === "all"
                ? TOOLS_DATA.length
                : cat.key === "trending"
                ? TOOLS_DATA.filter((t) => t.isTrending).length
                : TOOLS_DATA.filter((t) => t.category === cat.key).length;
            return (
              <button
                key={cat.key}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setSearchQuery("");
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  isActive
                    ? "bg-white text-black border-white shadow-md font-bold"
                    : "bg-[#0a0a0c] text-zinc-400 border-white/10 hover:border-white/25 hover:text-white"
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-colors ${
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

        {/* Tools Cards Grid */}
        {filteredTools.length === 0 ? (
          <div className="py-16 px-4 text-center rounded-2xl bg-[#0a0a0c] border border-white/10 space-y-4">
            <p className="text-zinc-400 text-sm">No utilities found matching &ldquo;{searchQuery}&rdquo;.</p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-zinc-500 font-mono text-[11px]">Popular Searches:</span>
              <button
                onClick={() => setSearchQuery("Resume Builder")}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 font-semibold transition-colors"
              >
                ✨ ATS Resume Builder
              </button>
              <button
                onClick={() => setSearchQuery("PDF Editor")}
                className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
              >
                Interactive PDF Editor
              </button>
              <button
                onClick={() => setSearchQuery("Image Compressor")}
                className="px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/20 hover:bg-purple-500/20 transition-colors"
              >
                Image Compressor
              </button>
              <button
                onClick={() => setSearchQuery("Recruiter Matcher")}
                className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
              >
                Recruiter Matcher
              </button>
            </div>
            <div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
                className="btn-solid text-xs mt-2"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        ) : (
          <div id="popular-tools" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}

        {/* Mid-Page Sponsored Advertisement Slot */}
        <AdSlot format="horizontal" />

      </section>

      {/* ========================================================================= */}
      {/* 3. ENTERPRISE PRIVACY ARCHITECTURE PILLARS                                */}
      {/* ========================================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08] bg-[#070708]">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-300 mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>ENTERPRISE PRIVACY ARCHITECTURE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-3">
              Why Users Choose ToolOut For Daily Documents &amp; Files
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Designed specifically to solve the data security nightmare of cloud upload converters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <div className="p-6 rounded-2xl bg-[#0a0a0c] border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">100% In-Browser Isolation</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Your PDF contracts, Word documents, media files, and passwords never touch our servers or cloud buckets. Everything compiles on your local CPU.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a0a0c] border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Sub-Second Processing</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Without server upload round-trips, conversions and PDF annotations happen instantaneously. Zero queue times, zero processing delays.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#0a0a0c] border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">No Hidden Paywalls</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Free for all users forever. No credit card required, no arbitrary page limits, and zero unwanted branding stamped on your exported files.
              </p>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* 4. SEO FAQ ACCORDION SECTION                                              */}
          {/* ========================================================================= */}
          <div className="max-w-3xl mx-auto pt-8 border-t border-white/[0.08]">
            <div className="text-center mb-8">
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
                    className="rounded-xl bg-[#0a0a0c] border border-white/10 overflow-hidden transition-colors"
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

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505]" />}>
      <HomeContent />
    </Suspense>
  );
}
