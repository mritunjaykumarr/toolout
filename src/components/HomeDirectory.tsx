"use client";

import { useEffect, useMemo, useRef, useState, useCallback, Suspense, startTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Bookmark, Braces, Check, Clock3, Command, FileText, FileType, Image as ImageIcon, Images, MonitorSmartphone, Search, ShieldCheck, Sparkles, Type, Users, X, Zap } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { TOOLS, CATEGORIES } from "@/lib/tools";
import ToolCard from "./ToolCard";
import { useToolbox } from "./ToolPreferences";

const flowSteps = [
  { title: "Search or just browse.", body: "Type what you need, or tap a category. Every tool sits in one clean, filterable list." },
  { title: "Open the workspace.", body: "It opens right here. Many file, image, and text tools do their work inside your browser." },
  { title: "Finish, then carry on.", body: "Copy it, download it, or bookmark the tool for next time. One less thing on the list." },
];


const workflows = [
  { title: "Make your next career move.", label: "FOR YOUR NEXT CHAPTER", description: "Build your resume, check its structure, and compare it with the role you want.", tools: ["resume-builder", "ats-checker", "recruiter-matcher"], className: "career" },
  { title: "Get your documents sorted.", label: "FOR THE EVERYDAY ADMIN", description: "Edit a PDF, prepare application photos, and get your files ready to share.", tools: ["pdf-editor", "exam-photo-resizer", "image-resizer"], className: "files" },
  { title: "Clear the small dev tasks.", label: "FOR YOUR NEXT BUILD", description: "Make sense of JSON, compare changes, and turn your data into TypeScript.", tools: ["json-formatter", "diff-checker", "json-to-ts"], className: "dev" },
];
const questions = [
  { q: "Are the tools free to use?", a: "The tools in this directory are free to use. Open a tool, add your input, and use the available copy or download action. Online integrations may depend on third-party availability and limits." },
  { q: "Do my files stay on my device?", a: "Many file, image, text, and PDF tools process content in your browser. AI assistance, domain lookups, train information, and email integrations use online services. Check the tool's instructions and our privacy policy before sharing sensitive information." },
  { q: "Can I save my favorite tools?", a: "Yes. Select the bookmark on a tool card or the Save tool button in a workspace. Your saved and recent tools are stored in this browser, without a ToolOut account. Clearing browser storage removes them." },
  { q: "Can I use ToolOut on my phone?", a: "Yes, the directory and tool workspaces adapt to smaller screens. A desktop browser is more comfortable for detailed PDF editing and larger documents. File size and processing speed depend on your device." },
];

// Static, decorative product-preview cards for the hero mockup (aria-hidden). Not linked — this is
// a picture of the product, mirrored by the real, interactive directory below.
const previewCards = [
  { icon: FileText, title: "PDF Editor", desc: "Annotate & sign PDFs" },
  { icon: FileType, title: "PDF to Word", desc: "Editable documents" },
  { icon: ImageIcon, title: "Image Resizer", desc: "Resize & compress" },
  { icon: Images, title: "Image Converter", desc: "PNG, JPG, WebP" },
  { icon: Braces, title: "JSON Formatter", desc: "Validate & prettify" },
  { icon: Type, title: "Text Tools", desc: "Count & transform" },
];
const previewTabs = ["Popular", "Media", "Developer", "Documents", "Text", "All"];

const valueCards = [
  { icon: Zap, title: "Save time", body: "Powerful tools that work instantly in your browser." },
  { icon: ShieldCheck, title: "Your data stays private", body: "Most tools run right in your browser, so your files never leave your device." },
  { icon: MonitorSmartphone, title: "Use anywhere", body: "Works on desktop, tablet and mobile." },
  { icon: Users, title: "Built for everyone", body: "Simple and easy to use, no technical skills needed." },
];

function DirectoryQuerySync({ onChange }: { onChange: (query: string, category: string) => void }) {
  const params = useSearchParams();
  useEffect(() => { onChange(params.get("q") || "", params.get("category") || "all"); }, [params, onChange]);
  return null;
}

export default function HomeDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("recommended");
  const { saved, recent, storageNotice } = useToolbox();
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  const syncQuery = useCallback((nextQuery: string, requested: string) => {
    startTransition(() => { setQuery(nextQuery); setCategory(CATEGORIES.some(item => item.key === requested) || requested === "saved" ? requested : "all"); });
  }, []);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); search.current?.focus(); search.current?.scrollIntoView({ block: "center", behavior: "instant" }); }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (!root.current) return;
    let disposed = false;
    let mm: ReturnType<typeof import("gsap").gsap.matchMedia> | undefined;

    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);

      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero-eyebrow]", { y: 14, opacity: 0, duration: .5 })
          .from("[data-hero-copy]", { y: 20, opacity: 0, duration: .6, stagger: .08 }, "-=.25");

        gsap.utils.toArray<HTMLElement>("[data-reveal], [data-split]").forEach((node) => {
          gsap.from(node, {
            y: 18, opacity: 0, duration: .5, ease: "power2.out",
            scrollTrigger: { trigger: node, start: "top 88%" },
          });
        });

        // "How it works" walkthrough: left copy stagger, per-card reveal, and a snap-per-step
        // vertical timeline whose azure fill (transform: scaleY) advances to the active node.
        const flowCopy = gsap.utils.toArray<HTMLElement>("[data-flow-copy]");
        if (flowCopy.length) {
          gsap.from(flowCopy, {
            y: 24, opacity: 0, duration: .55, ease: "power2.out", stagger: .1,
            scrollTrigger: { trigger: ".flow-visual", start: "top 82%" },
          });
        }

        const steps = gsap.utils.toArray<HTMLElement>("[data-flow-step]");
        const nodes = gsap.utils.toArray<HTMLElement>("[data-flow-node]");
        const fill = root.current?.querySelector<HTMLElement>("[data-flow-fill]") ?? null;
        const line = root.current?.querySelector<HTMLElement>(".flow-line") ?? null;

        steps.forEach((step) => {
          gsap.from(step, {
            y: 20, opacity: 0, duration: .5, ease: "power2.out",
            scrollTrigger: { trigger: step, start: "top 88%" },
          });
        });

        let current = 0;
        const activate = (idx: number) => {
          current = idx;
          steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
          nodes.forEach((n, i) => {
            n.classList.toggle("is-active", i === idx);
            n.classList.toggle("is-done", i < idx);
          });
          if (fill && line && nodes[idx]) {
            const lineRect = line.getBoundingClientRect();
            const nRect = nodes[idx].getBoundingClientRect();
            const frac = lineRect.height ? (nRect.top - lineRect.top + nRect.height / 2) / lineRect.height : 0;
            gsap.to(fill, { scaleY: Math.min(1, Math.max(0, frac)), duration: .35, ease: "power2.out" });
          }
        };

        if (steps.length) {
          steps.forEach((step, i) => {
            ScrollTrigger.create({
              trigger: step,
              start: "top 65%",
              end: "bottom 45%",
              onToggle: (self) => { if (self.isActive) activate(i); },
            });
          });
          activate(0);
        }

        const onRefresh = () => activate(current);
        ScrollTrigger.addEventListener("refresh", onRefresh);
        ScrollTrigger.refresh();
        return () => { ScrollTrigger.removeEventListener("refresh", onRefresh); };
      }, root);
    })();

    return () => { disposed = true; mm?.revert(); };
  }, []);
  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const result = TOOLS.filter(tool => (category === "all" || (category === "saved" ? saved.includes(tool.id) : category === "trending" ? tool.isTrending : tool.category === category)) && terms.every(term => [tool.title, tool.desc, tool.id, ...tool.tags].join(" ").toLowerCase().includes(term)));
    return sort === "az" ? result.sort((a, b) => a.title.localeCompare(b.title)) : result;
  }, [query, category, sort, saved]);
  const recentTools = recent.map(id => TOOLS.find(tool => tool.id === id)).filter(tool => tool !== undefined).slice(0, 4);
  const selectCategory = (value: string) => {
    setCategory(value);
    const url = new URL(window.location.href);
    if (value === "all") url.searchParams.delete("category"); else url.searchParams.set("category", value);
    if (query) url.searchParams.set("q", query); else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}#tool-directory`);
  };
  const submitHeroSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q", query); else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}#tool-directory`);
    document.getElementById("directory-results")?.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
  };

  return <div className="landing" ref={root}>
    <Suspense fallback={null}><DirectoryQuerySync onChange={syncQuery} /></Suspense>
    <section className="landing-hero">
      <div className="hero-bg" aria-hidden="true"><span className="hero-bg-grid" /><span className="hero-bg-glow" /></div>
      <div className="safe-container hero-grid">
      <div className="hero-copy">
        <div className="hero-pill-row" data-hero-eyebrow>
          <span className="hero-pill"><span className="hero-pill-dot" />{TOOLS.length} FREE TOOLS</span>
          <span className="hero-pill-note">SIMPLE. FAST. NO INSTALLATION.</span>
        </div>
        <h1 data-hero-copy>Everyday tools<br />for <span>real work.</span></h1>
        <p className="hero-description" data-hero-copy>ToolOut brings all your essential tools together — from PDFs and images to JSON, text and more. Simple, fast and free to use.</p>
        <form className="hero-search" role="search" data-hero-copy onSubmit={submitHeroSearch}>
          <Search size={19} aria-hidden="true" />
          <label htmlFor="hero-query" className="sr-only">Find a tool</label>
          <input id="hero-query" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a tool (e.g. image resize, pdf, json...)" autoComplete="off" />
          <button type="submit" aria-label="Search tools"><ArrowRight size={18} /></button>
        </form>
        <div className="hero-proof" data-hero-copy><span><Check size={15} /> Free to use</span><span><Check size={15} /> No installation</span><span><Check size={15} /> Works on any device</span></div>
        <div className="hero-social-login-bar" data-hero-copy>
          <span className="hero-social-login-badge">
            <span className="hero-social-login-pulse" />
            NEW
          </span>
          <span className="hero-social-login-label">
            Now sign in with
          </span>
          <div className="hero-social-login-badges" aria-label="Sign in providers">
            <Link href="/login" className="hero-social-badge hero-social-badge--google" title="Google">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Google</span>
            </Link>
            <Link href="/login" className="hero-social-badge hero-social-badge--github" title="GitHub">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>GitHub</span>
            </Link>
            <Link href="/login" className="hero-social-badge hero-social-badge--linkedin" title="LinkedIn">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#0A66C2" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14z" />
                <path fill="#FFF" d="M8.5 19H6.1V10.9h2.4V19zM7.3 9.8c-.8 0-1.4-.6-1.4-1.4s.6-1.4 1.4-1.4 1.4.6 1.4 1.4-.6 1.4-1.4 1.4zm10.7 9.2h-2.4v-4c0-1-.4-1.6-1.3-1.6-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.8v3.8h-2.4s.03-7.3 0-8.1h2.4v1.1c.3-.5 1-1.2 2.3-1.2 1.7 0 3 1.1 3 3.5V19z" />
              </svg>
              <span>LinkedIn</span>
            </Link>
            <Link href="/login" className="hero-social-badge hero-social-badge--facebook" title="Facebook">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                <path fill="#FFF" d="M16.671 15.463l.532-3.47h-3.328V9.743c0-.949.465-1.874 1.956-1.874h1.533V4.916s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.663H7.078v3.47h3.067v8.385c.613.097 1.24.148 1.878.148.638 0 1.265-.051 1.878-.148v-8.385h2.77z" />
              </svg>
              <span>Facebook</span>
            </Link>
            <Link href="/login" className="hero-social-badge hero-social-badge--x" title="X">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>X</span>
            </Link>
          </div>
        </div>
      </div>
      <div className="hero-preview" data-hero-copy aria-hidden="true">
        <div className="hero-preview-bar"><span className="hero-preview-dots"><i /><i /><i /></span><span>toolout.online</span></div>
        <div className="hero-preview-body">
          <div className="hero-preview-search"><Search size={14} /> Search tools</div>
          <div className="hero-preview-tabs">{previewTabs.map((tab, i) => <span key={tab} className={i === 0 ? "is-active" : ""}>{tab}</span>)}</div>
          <ul className="hero-preview-list">
            {previewCards.map(card => { const Icon = card.icon; return <li key={card.title}><span className="hero-preview-ico"><Icon size={17} /></span><div><h4>{card.title}</h4><span>{card.desc}</span></div><ArrowUpRight size={15} /></li>; })}
          </ul>
        </div>
      </div>
    </div></section>
    <div className="value-strip"><div className="safe-container value-grid">{valueCards.map(card => { const Icon = card.icon; return <article key={card.title} className="value-card" data-reveal><span className="value-icon"><Icon size={19} /></span><h3>{card.title}</h3><p>{card.body}</p></article>; })}</div></div>

    <section id="tool-directory" className="safe-container directory-v2" aria-labelledby="directory-heading">
      <div className="section-heading"><div><span className="label-kicker">THE TOOLBOX</span><h2 id="directory-heading" data-split>What are we getting done today?</h2><p>Find the right tool. Make a little progress.</p></div><span className="collection-count"><span /> {TOOLS.length} free tools, ready when you are</span></div>
      <form className="directory-search" role="search" data-reveal onSubmit={event => { event.preventDefault(); document.getElementById("directory-results")?.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" }); }}><Search size={21} /><label htmlFor="directory-query" className="sr-only">Find a tool</label><input ref={search} id="directory-query" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try “compress image”, “resume”, or “PDF”" autoComplete="off" />{query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={18} /></button> : <kbd><Command size={12} /> K</kbd>}<button type="submit" className="search-submit">Search <ArrowRight size={15} /></button></form>
      {recentTools.length > 0 && <div className="recent-tools"><span><Clock3 size={14} /> Pick up where you left off</span>{recentTools.map(tool => <Link key={tool.id} href={tool.path}>{tool.title}<ArrowUpRight size={12} /></Link>)}</div>}
      <div className="directory-premium-frame">
      <div className="directory-layout">
        <aside className="directory-sidebar" aria-label="Filter tools"><span className="filter-label" id="browse-heading">BROWSE BY CATEGORY</span><div className="category-filters">{CATEGORIES.filter(item => item.key !== "trending").map(item => { const Icon = item.icon; return <button type="button" key={item.key} onClick={() => selectCategory(item.key)} className={category === item.key ? "is-active" : ""} aria-pressed={category === item.key}><Icon size={17} /><span>{item.label}</span><small>{item.key === "all" ? TOOLS.length : TOOLS.filter(tool => tool.category === item.key).length}</small></button>; })}<button type="button" onClick={() => selectCategory("saved")} className={`saved-filter ${category === "saved" ? "is-active" : ""}`} aria-pressed={category === "saved"}><Bookmark size={17} /><span>Saved tools</span><small>{saved.length}</small></button></div><div className="sidebar-note"><Sparkles size={21} /><h3>Your own little toolbox.</h3><p>Bookmark the tools you love. They’ll be here next time.</p><Link href="/contact">Missing a tool? Tell us <ArrowUpRight size={13} /></Link></div></aside>
        <div className="directory-results" id="directory-results"><div className="results-toolbar"><div className="results-header-info"><h3 className="results-title-text">{category === "saved" ? "Your saved tools" : CATEGORIES.find(item => item.key === category)?.label || "All tools"}</h3><p className="results-subtitle-text">{filtered.length} handpicked {filtered.length === 1 ? "tool" : "tools"} for India</p></div><label className="sort-dropdown-wrap"><span className="sr-only">Sort tools</span><select value={sort} onChange={event => setSort(event.target.value)} className="sort-dropdown-select"><option value="recommended">Recommended ▾</option><option value="az">Name: A-Z ▾</option></select></label></div><div className="directory-grid">{filtered.map(tool => <ToolCard key={tool.id} tool={tool} />)}</div>{filtered.length === 0 && <div className="directory-empty"><Search size={30} /><h3>{category === "saved" && !query ? "Make this toolbox yours." : "No tools found just yet."}</h3><p>{category === "saved" && !query ? "Tap the bookmark on any tool to save it here." : "Try a shorter search, or explore all categories."}</p><button type="button" className="primary-action" onClick={() => { setQuery(""); setCategory("all"); window.history.replaceState(null, "", "/#tool-directory"); }}>Explore all tools <ArrowRight size={16} /></button></div>}<p className="storage-notice" role="status">{storageNotice}</p></div>
      </div>
      </div>
    </section>

    <section className="flow-section" id="how-it-works" aria-labelledby="flow-heading"><div className="safe-container flow-grid">
      <div className="flow-visual">
        <span className="label-kicker" data-flow-copy>HOW IT WORKS</span>
        <h2 id="flow-heading" data-flow-copy>Three steps.<br />Barely a detour.</h2>
        <p data-flow-copy>No accounts, no setup, no hunting through menus. Pick a tool and get on with your day.</p>
        <a href="#tool-directory" className="primary-action" data-flow-copy>Jump to the tools <ArrowRight size={16} /></a>
      </div>
      <ol className="flow-steps" data-flow-steps>
        <span className="flow-line" aria-hidden="true"><span className="flow-line-fill" data-flow-fill /></span>
        {flowSteps.map((step, index) => <li className="flow-step" data-flow-step key={step.title}><span className="flow-node" data-flow-node aria-hidden="true"><i /></span><span className="flow-index">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}
      </ol>
    </div></section>

    <section id="workflows" className="workflow-section"><div className="safe-container"><div className="section-heading"><div><span className="label-kicker">A GOOD PLACE TO START</span><h2 data-split>A few tools. A bigger difference.</h2><p>Little collections for the work you have in mind.</p></div></div><div className="workflow-grid" id="popular-tools">{workflows.map((workflow, index) => <m.article key={workflow.title} className={`workflow-card ${workflow.className}`} initial={false} whileInView={reduced ? undefined : { y: [12, 0] }} viewport={{ once: true, amount: .3 }} transition={{ duration: .5, delay: index * .07 }}><span className="label-kicker">{workflow.label}</span><h3>{workflow.title}</h3><p>{workflow.description}</p><div>{workflow.tools.map((id, i) => { const tool = TOOLS.find(item => item.id === id)!; return <Link key={id} href={tool.path}><span>0{i + 1}</span>{tool.title}<ArrowUpRight size={16} /></Link>; })}</div></m.article>)}</div></div></section>
    <section className="safe-container faq-section"><div><span className="label-kicker">GOOD TO KNOW</span><h2 data-split>Small questions.<br />Straight answers.</h2><p>Need a hand with something else?</p><Link href="/contact" className="text-action">Let’s help you out <ArrowUpRight size={16} /></Link></div><div className="home-faqs">{questions.map(item => <details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div></section>
    <section className="safe-container"><div className="closing-note" data-reveal><span className="closing-icon"><Zap size={29} /></span><div><h2>Your next task? Consider it started.</h2><p>Keep a few useful tools in your corner.</p></div><a href="#tool-directory" className="primary-action">Explore the toolbox <ArrowRight size={16} /></a></div></section>
  </div>;
}
