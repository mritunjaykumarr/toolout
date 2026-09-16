"use client";

import { useEffect, useMemo, useState, useRef, Suspense, startTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight, Briefcase, CheckCircle2, Code2, FileCheck, FileJson, FileText, Globe,
  KeyRound, Layers, Lock, Mail, Minimize2, PenTool, Play, QrCode, Receipt,
  Search, ShieldCheck, Sliders, Sparkles, SplitSquareVertical, Terminal,
  Train, Type, Video, X, Zap, type LucideIcon,
} from "lucide-react";
import ToolCard, { type ToolItemData } from "@/components/ToolCard";

const TOOLS: ToolItemData[] = [
  { id: "ats-checker", title: "AI ATS Resume Checker", category: "career-hiring", categoryLabel: "Career", desc: "Upload your resume (PDF/Word) to audit ATS compatibility, keyword match, and formatting.", path: "/tools/ats-checker", icon: FileCheck, tags: ["ATS", "Resume", "Scanner"], badge: "Trending", isTrending: true },
  { id: "resume-builder", title: "ATS Resume Builder", category: "career-hiring", categoryLabel: "Career", desc: "Build a polished, ATS-friendly resume with live editing and PDF export.", path: "/tools/resume-builder", icon: Sparkles, tags: ["Resume", "ATS"], badge: "Trending", isTrending: true },
  { id: "pdf-editor", title: "PDF Editor", category: "media-files", categoryLabel: "PDF & Files", desc: "Annotate, sign, redact, and add text to PDF documents in your browser.", path: "/tools/pdf-editor", icon: PenTool, tags: ["PDF", "Sign"], badge: "Popular", isTrending: true },
  { id: "qr-code-generator", title: "QR Code Studio", category: "media-files", categoryLabel: "PDF & Files", desc: "Create clear, branded QR codes for links, Wi-Fi, contacts, and more.", path: "/tools/qr-code-generator", icon: QrCode, tags: ["QR", "SVG"], badge: "Trending", isTrending: true },
  { id: "image-resizer", title: "Image Compressor", category: "media-files", categoryLabel: "PDF & Files", desc: "Resize, convert, and compress images without uploading them to a server.", path: "/tools/image-resizer", icon: Minimize2, tags: ["Image", "WebP"], badge: "Popular", isTrending: true },
  { id: "word-counter", title: "Word Counter", category: "text-content", categoryLabel: "Text", desc: "Count words and characters, estimate reading time, and surface keyword frequency.", path: "/tools/word-counter", icon: Type, tags: ["Words", "Text"], badge: "Popular", isTrending: true },
  { id: "invoice-generator", title: "Invoice Generator", category: "business-finance", categoryLabel: "Business", desc: "Create a professional, itemized invoice and export it as a clean PDF.", path: "/tools/invoice-generator", icon: Receipt, tags: ["Invoice", "PDF"], badge: "Featured", isTrending: true },
  { id: "pdf-suite", title: "PDF Suite", category: "media-files", categoryLabel: "PDF & Files", desc: "Merge, split, rotate, compress, watermark, and convert PDFs in one place.", path: "/tools/pdf-suite", icon: FileText, tags: ["Merge", "Convert"], badge: "Featured", isTrending: true },
  { id: "recruiter-matcher", title: "Resume Matcher", category: "career-hiring", categoryLabel: "Career", desc: "Compare your skills with a job description and find the gaps to address.", path: "/tools/recruiter-matcher", icon: Briefcase, tags: ["Jobs", "Skills"], badge: "Featured", isTrending: true },
  { id: "file-converter", title: "File Converter", category: "media-files", categoryLabel: "PDF & Files", desc: "Convert common image, media, and data formats locally in your browser.", path: "/tools/file-converter", icon: Sliders, tags: ["Convert", "Media"], badge: "Popular", isTrending: true },
  { id: "case-converter", title: "Case Converter", category: "text-content", categoryLabel: "Text", desc: "Change text into title, sentence, camel, snake, kebab, upper, or lower case.", path: "/tools/case-converter", icon: Type, tags: ["Case", "Format"], badge: "Popular" },
  { id: "json-formatter", title: "JSON Formatter", category: "code-types", categoryLabel: "Developer", desc: "Validate, format, minify, and inspect JSON with helpful error feedback.", path: "/tools/json-formatter", icon: FileJson, tags: ["JSON", "Validate"], badge: "Popular" },
  { id: "password-generator", title: "Password Generator", category: "crypto-utils", categoryLabel: "Utilities", desc: "Generate strong passwords and memorable passphrases using secure randomness.", path: "/tools/password-generator", icon: KeyRound, tags: ["Secure", "Password"], badge: "Featured" },
  { id: "diff-checker", title: "Diff Checker", category: "code-types", categoryLabel: "Developer", desc: "Compare two versions of text or code side by side and spot every difference.", path: "/tools/diff-checker", icon: SplitSquareVertical, tags: ["Compare", "Code"], badge: "Popular" },
  { id: "domain-checker", title: "Domain Checker", category: "web-domain", categoryLabel: "Web", desc: "Look up domain registration details, nameservers, and expiry information.", path: "/tools/domain-checker", icon: Globe, tags: ["WHOIS", "DNS"] },
  { id: "og-preview", title: "Social Preview", category: "web-domain", categoryLabel: "Web", desc: "Preview Open Graph cards and generate metadata for social sharing.", path: "/tools/og-preview", icon: Globe, tags: ["Open Graph", "SEO"] },
  { id: "json-to-ts", title: "JSON to TypeScript", category: "code-types", categoryLabel: "Developer", desc: "Turn JSON examples into dependable TypeScript interfaces in seconds.", path: "/tools/json-to-ts", icon: Code2, tags: ["Types", "JSON"] },
  { id: "playground", title: "Code Playground", category: "code-types", categoryLabel: "Developer", desc: "Prototype HTML, CSS, and JavaScript in a fast live preview workspace.", path: "/tools/playground", icon: Play, tags: ["HTML", "CSS"], badge: "Featured" },
  { id: "dev-utils", title: "Developer Utilities", category: "crypto-utils", categoryLabel: "Utilities", desc: "Generate UUIDs, encode Base64, and calculate SHA-256 hashes in one workspace.", path: "/tools/dev-utils", icon: Terminal, tags: ["UUID", "Hash"] },
  { id: "bulk-mailer", title: "Bulk Mailer", category: "email-outreach", categoryLabel: "Outreach", desc: "Prepare personalised email campaigns with CSV contacts and Gmail OAuth.", path: "/tools/bulk-mailer", icon: Mail, tags: ["Email", "CSV"], badge: "Featured" },
  { id: "irctc", title: "Rail Status", category: "transit-travel", categoryLabel: "Travel", desc: "Check PNR, live train status, station boards, routes, and fares.", path: "/tools/irctc", icon: Train, tags: ["PNR", "Train"] },
  { id: "terabox-downloader", title: "TeraBox Downloader", category: "media-files", categoryLabel: "PDF & Files", desc: "Open supported TeraBox links for direct playback and download options.", path: "/tools/terabox-downloader", icon: Video, tags: ["Video", "TeraBox"], badge: "Trending", isTrending: true },
  { id: "pdf-compressor", title: "PDF Compressor", category: "media-files", categoryLabel: "PDF & Files", desc: "Reduce PDF file size while retaining the quality you need.", path: "/tools/pdf-suite?tab=compress", icon: Minimize2, tags: ["Compress", "PDF"] },
  { id: "word-to-pdf", title: "Word to PDF", category: "media-files", categoryLabel: "PDF & Files", desc: "Convert Word documents into well-formatted PDFs without extra software.", path: "/tools/pdf-suite?tab=word-to-pdf", icon: FileText, tags: ["DOCX", "PDF"] },
  { id: "pdf-to-word", title: "PDF to Word", category: "media-files", categoryLabel: "PDF & Files", desc: "Extract a PDF into an editable Word document for your next revision.", path: "/tools/pdf-suite?tab=pdf-to-word", icon: FileText, tags: ["PDF", "DOCX"] },
];

const CATEGORIES: { key: string; label: string; icon: LucideIcon; description: string }[] = [
  { key: "all", label: "All tools", icon: Layers, description: "The complete ToolOut collection" },
  { key: "trending", label: "Most used", icon: Sparkles, description: "Popular tools this week" },
  { key: "media-files", label: "PDF & files", icon: FileText, description: "Edit, convert, and create files" },
  { key: "career-hiring", label: "Career", icon: Briefcase, description: "Apply with more confidence" },
  { key: "text-content", label: "Text", icon: Type, description: "Write, count, and transform text" },
  { key: "code-types", label: "Developer", icon: Code2, description: "Practical tools for building" },
  { key: "business-finance", label: "Business", icon: Receipt, description: "Simple billing essentials" },
  { key: "web-domain", label: "Web", icon: Globe, description: "Domains and sharing previews" },
  { key: "crypto-utils", label: "Utilities", icon: Terminal, description: "Small, dependable helpers" },
  { key: "email-outreach", label: "Outreach", icon: Mail, description: "Email campaign preparation" },
  { key: "transit-travel", label: "Travel", icon: Train, description: "Indian rail information" },
];

const QUICK_STARTS = [
  { label: "Edit a PDF", query: "pdf editor", icon: PenTool },
  { label: "Build a resume", query: "resume", icon: Sparkles },
  { label: "Compress an image", query: "image compressor", icon: Minimize2 },
  { label: "Create an invoice", query: "invoice", icon: Receipt },
];

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = searchParams.get("q");
    if (query) {
      startTransition(() => setSearchQuery(query));
      document.getElementById("tool-directory")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const liveSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter((tool) => {
      const searchable = [tool.title, tool.desc, tool.id, tool.categoryLabel, ...tool.tags].join(" ").toLowerCase();
      return q.split(/\s+/).every((term) => searchable.includes(term));
    });
  }, [searchQuery]);

  const popularTools = useMemo(() => {
    return TOOLS.filter((t) => t.isTrending || t.badge === "Popular" || t.badge === "Trending").slice(0, 4);
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const categoryMatches = activeCategory === "all" || (activeCategory === "trending" ? tool.isTrending : tool.category === activeCategory);
      if (!query) return categoryMatches;
      const searchable = [tool.title, tool.desc, tool.id, tool.categoryLabel, ...tool.tags].join(" ").toLowerCase();
      return categoryMatches && query.split(/\s+/).every((term) => searchable.includes(term));
    });
  }, [activeCategory, searchQuery]);

  const chooseCategory = (key: string) => {
    setActiveCategory(key);
    setSearchQuery("");
    document.getElementById("tool-directory")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (liveSuggestions.length > 0) {
      router.push(liveSuggestions[0].path);
      setIsFocused(false);
    } else {
      document.getElementById("tool-directory")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero__glow" aria-hidden="true" />
        <div className="safe-container relative z-10 grid items-center gap-12 py-16 lg:grid-cols-[1.08fr_.92fr] lg:py-24">
          <div className="max-w-2xl relative z-20">
            <div className="eyebrow"><ShieldCheck className="h-3.5 w-3.5" /> Private tools. Clear results.</div>
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl lg:leading-[1.04]">
              Free online tools, <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">made beautifully simple.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Build ATS resumes, edit &amp; sign PDFs, create custom QR codes, and solve daily work tasks with fast, 100% private in-browser tools with zero sign-up.
            </p>

            {/* Interactive Search Panel with Live Floating Suggestions */}
            <div ref={searchContainerRef} className="mt-8 max-w-xl">
              <div className="relative">
                <form onSubmit={handleSearchSubmit}>
                  <label className="search-panel cursor-text" htmlFor="tool-search">
                    <Search className="h-5 w-5 text-sky-300 shrink-0" />
                    <input
                      id="tool-search"
                      value={searchQuery}
                      onChange={(event) => {
                        setSearchQuery(event.target.value);
                        setIsFocused(true);
                      }}
                      onFocus={() => setIsFocused(true)}
                      placeholder="What do you need to do?"
                      autoComplete="off"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setIsFocused(true);
                        }}
                        aria-label="Clear search"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </label>
                </form>

                {/* Live Search Suggestions Dropdown */}
                {isFocused && (
                  <div className="hero-search-dropdown animate-in fade-in slide-in-from-top-2 duration-150">
                    {searchQuery.trim().length > 0 ? (
                      liveSuggestions.length > 0 ? (
                        <div className="p-2 space-y-1">
                          <div className="search-drop-border search-drop-muted flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-800/80">
                            <span>Matching Tools ({liveSuggestions.length})</span>
                            <span className="text-[10px] text-sky-400 font-normal">Press Enter to open</span>
                          </div>
                          <div className="max-h-[280px] overflow-y-auto space-y-1 overscroll-contain no-scrollbar">
                            {liveSuggestions.slice(0, 5).map((tool) => {
                              const Icon = tool.icon;
                              return (
                                <Link
                                  key={tool.id}
                                  href={tool.path}
                                  onClick={() => setIsFocused(false)}
                                  className="search-drop-hover flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-sky-500/10 transition-colors group text-left"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="search-drop-icon w-8 h-8 rounded-lg bg-sky-400/10 border border-sky-400/20 text-sky-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                      <Icon className="w-4 h-4" />
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="search-drop-title text-xs font-semibold text-white group-hover:text-sky-300 transition-colors truncate">
                                          {tool.title}
                                        </span>
                                        {tool.badge && (
                                          <span className="search-drop-badge text-[9px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 font-medium shrink-0">
                                            {tool.badge}
                                          </span>
                                        )}
                                        <span className="search-drop-muted text-[10px] text-slate-400 hidden sm:inline truncate">
                                          • {tool.categoryLabel}
                                        </span>
                                      </div>
                                      <p className="search-drop-muted text-[11px] text-slate-400 truncate max-w-md">{tool.desc}</p>
                                    </div>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-all shrink-0" />
                                </Link>
                              );
                            })}
                          </div>
                          <div className="search-drop-border border-t border-slate-800/80 pt-2 pb-1 px-2">
                            <button
                              type="button"
                              onClick={() => {
                                setIsFocused(false);
                                document.getElementById("tool-directory")?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors"
                            >
                              <span>View all {liveSuggestions.length} matching tools in directory</span>
                              <ArrowRight className="w-3 h-3 rotate-90" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 text-center space-y-3">
                          <div>
                            <p className="search-drop-title text-xs text-slate-300 font-medium">
                              No tools found matching &ldquo;<span className="text-sky-300 font-semibold">{searchQuery}</span>&rdquo;
                            </p>
                            <p className="search-drop-muted mt-1 text-[11px] text-slate-400">
                              Try checking for common terms or jump directly into popular tools:
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            {popularTools.map((tool) => {
                              const Icon = tool.icon;
                              return (
                                <Link
                                  key={tool.id}
                                  href={tool.path}
                                  onClick={() => setIsFocused(false)}
                                  className="search-drop-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900/90 hover:border-sky-400/50 hover:bg-sky-500/10 text-xs text-slate-200 hover:text-sky-200 transition-colors shadow-sm"
                                >
                                  <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                  <span>{tool.title}</span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )
                    ) : (
                      <div className="p-3">
                        <p className="search-drop-border search-drop-muted px-2 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800/80">
                          Popular Tools
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
                          {popularTools.map((tool) => {
                            const Icon = tool.icon;
                            return (
                              <Link
                                key={tool.id}
                                href={tool.path}
                                onClick={() => setIsFocused(false)}
                                className="search-drop-hover flex items-center gap-2.5 p-2 rounded-xl hover:bg-sky-500/10 transition-colors group text-left"
                              >
                                <span className="search-drop-icon w-7 h-7 rounded-lg bg-sky-400/10 border border-sky-400/20 text-sky-300 flex items-center justify-center shrink-0">
                                  <Icon className="w-3.5 h-3.5" />
                                </span>
                                <span className="search-drop-title text-xs font-medium text-slate-200 group-hover:text-white truncate">
                                  {tool.title}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Suggestion Chips */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span>Try:</span>
                {["merge PDF", "resume", "JSON", "invoice", "QR code"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag);
                      setIsFocused(true);
                    }}
                    className="rounded-md border border-slate-700/80 bg-slate-900/60 px-2 py-0.5 text-xs text-sky-200 hover:border-sky-400/50 hover:bg-sky-500/10 transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hero-workflow-card">
            <div className="hero-art" aria-hidden="true">
              <img
                src="/images/toolout-hero-v3.png"
                alt="ToolOut Online Productivity Workspace Preview"
                width={640}
                height={420}
                loading="eager"
              />
              <div className="hero-art__caption"><span>One calm place for useful work</span><span>Private by design</span></div>
            </div>
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">Start here</p><h2 className="mt-1 text-xl font-semibold text-white">Choose your next task</h2></div>
              <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200">No account needed</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {QUICK_STARTS.map((item) => {
                const Icon = item.icon;
                return <button key={item.label} type="button" onClick={() => { setActiveCategory("all"); setSearchQuery(item.query); document.getElementById("tool-directory")?.scrollIntoView({ behavior: "smooth" }); }} className="quick-start-card"><span><Icon className="h-4 w-4" /></span><span>{item.label}</span><ArrowRight className="h-4 w-4" /></button>;
              })}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
              <div><strong>{TOOLS.length}+</strong><span>tools</span></div><div><strong>Local</strong><span>processing</span></div><div><strong>Free</strong><span>to use</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="safe-container py-12 sm:py-16" aria-labelledby="browse-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="section-kicker">Browse by purpose</p><h2 id="browse-heading" className="section-title">A place for every task.</h2></div>
          <p className="max-w-sm text-sm leading-6 text-slate-400">Pick a category to reduce the noise, or search by the outcome you want.</p>
        </div>
        <div className="category-grid mt-7">
          {CATEGORIES.slice(2, 8).map((category) => {
            const Icon = category.icon;
            return <button type="button" key={category.key} onClick={() => chooseCategory(category.key)} className="category-card"><span className="category-card__icon"><Icon className="h-5 w-5" /></span><span><strong>{category.label}</strong><small>{category.description}</small></span><ArrowRight className="h-4 w-4" /></button>;
          })}
        </div>
      </section>

      <section id="tool-directory" className="directory-section" aria-labelledby="directory-heading">
        <div className="safe-container py-12 sm:py-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="section-kicker">Tool directory</p><h2 id="directory-heading" className="section-title">Find the right tool, fast.</h2></div>
            <div className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm text-slate-300"><strong className="text-white">{filteredTools.length}</strong> {filteredTools.length === 1 ? "tool" : "tools"} available</div>
          </div>
          <div className="category-pills mt-7" role="toolbar" aria-label="Filter tools by category">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              const active = activeCategory === category.key && !searchQuery;
              return <button type="button" key={category.key} onClick={() => chooseCategory(category.key)} aria-pressed={active} className={active ? "category-pill category-pill--active" : "category-pill"}><Icon className="h-3.5 w-3.5" />{category.label}</button>;
            })}
          </div>
          {filteredTools.length ? (
            <div id="popular-tools" className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filteredTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div>
          ) : (
            <div className="empty-directory mt-8"><Search className="h-5 w-5" /><h3>No matching tools found</h3><p>Try a broader word, or clear the search and browse categories.</p><button type="button" className="btn-solid" onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}>Show all tools</button></div>
          )}
        </div>
      </section>

      <section className="safe-container py-14 sm:py-18">
        <div className="trust-panel">
          <div><p className="section-kicker text-sky-200">Built around your work</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Less friction. More finished tasks.</h2></div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div><Lock className="h-5 w-5 text-sky-300" /><h3>Private by design</h3><p>Most file work runs right in your browser.</p></div>
            <div><Zap className="h-5 w-5 text-sky-300" /><h3>Focused tools</h3><p>Each workspace has one job and a clear next step.</p></div>
            <div><CheckCircle2 className="h-5 w-5 text-sky-300" /><h3>Simple from start</h3><p>No setup walls or confusing feature clutter.</p></div>
          </div>
          <Link href="/about" className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-sky-200">How ToolOut protects your work <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#08111f]" />}><HomeContent /></Suspense>;
}
