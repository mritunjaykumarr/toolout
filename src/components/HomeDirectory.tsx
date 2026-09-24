"use client";

import { useEffect, useMemo, useRef, useState, useCallback, Suspense, startTransition } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Bookmark, Check, Clock3, Command, Layers, Search, ShieldCheck, Sparkles, X, Zap } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { TOOLS, CATEGORIES } from "@/lib/tools";
import ToolCard from "./ToolCard";
import HeroPlayground from "./HeroPlayground";
import { useToolbox } from "./ToolPreferences";

// WebGL hero orb — client-only so it never touches SSR, and lazily fetched so
// the three.js/R3F bundle stays off the critical path until the page is live.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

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
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
      ]);
      if (disposed || !root.current) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      try { await document.fonts?.ready; } catch { /* fonts API unavailable */ }
      if (disposed || !root.current) return;

      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splits: InstanceType<typeof SplitText>[] = [];
        const teardown: Array<() => void> = [];

        gsap.timeline({ defaults: { ease: "power3.out" } })
          .from("[data-hero-eyebrow]", { y: 16, opacity: 0, duration: .5 })
          .from("[data-hero-copy]", { y: 26, opacity: 0, duration: .8, stagger: .1 }, "-=.25")
          .from("[data-hero-art]", { y: 40, opacity: 0, scale: .96, duration: .9, clearProps: "opacity,scale" }, "-=.6");

        gsap.to(".hero-canvas", {
          yPercent: 16, ease: "none",
          scrollTrigger: { trigger: ".landing-hero", start: "top top", end: "bottom top", scrub: true },
        });

        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((heading) => {
          const split = new SplitText(heading, { type: "words", wordsClass: "split-word" });
          splits.push(split);
          gsap.from(split.words, {
            yPercent: 60, opacity: 0, duration: .7, stagger: .045, ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 85%" },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((node) => {
          gsap.from(node, {
            y: 32, opacity: 0, duration: .7, ease: "power2.out",
            scrollTrigger: { trigger: node, start: "top 88%" },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((node) => {
          const end = Number(node.dataset.count || "0");
          const box = { v: 0 };
          gsap.to(box, {
            v: end, duration: 1.6, ease: "power2.out",
            scrollTrigger: { trigger: node, start: "top 90%" },
            onUpdate: () => { if (node.firstChild) node.firstChild.nodeValue = Math.round(box.v).toString(); },
          });
        });

        gsap.to(".flow-progress span", {
          scaleX: 1, transformOrigin: "left center", ease: "none",
          scrollTrigger: { trigger: ".flow-section", start: "top 45%", end: "bottom 75%", scrub: true },
        });
        gsap.utils.toArray<HTMLElement>(".flow-step").forEach((step) => {
          ScrollTrigger.create({
            trigger: step, start: "top 60%", end: "bottom 60%",
            onToggle: (self) => step.classList.toggle("is-active", self.isActive),
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((btn) => {
          const xTo = gsap.quickTo(btn, "x", { duration: .4, ease: "power3.out" });
          const yTo = gsap.quickTo(btn, "y", { duration: .4, ease: "power3.out" });
          const move = (event: PointerEvent) => {
            const r = btn.getBoundingClientRect();
            xTo((event.clientX - (r.left + r.width / 2)) * .35);
            yTo((event.clientY - (r.top + r.height / 2)) * .5);
          };
          const reset = () => { xTo(0); yTo(0); };
          btn.addEventListener("pointermove", move);
          btn.addEventListener("pointerleave", reset);
          teardown.push(() => { btn.removeEventListener("pointermove", move); btn.removeEventListener("pointerleave", reset); });
        });

        ScrollTrigger.refresh();
        return () => { splits.forEach((split) => split.revert()); teardown.forEach((fn) => fn()); };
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

  return <div className="landing" ref={root}>
    <Suspense fallback={null}><DirectoryQuerySync onChange={syncQuery} /></Suspense>
    <section className="landing-hero">{!reduced && <HeroScene />}<div className="hero-aurora" aria-hidden="true" /><div className="safe-container hero-grid">
      <div className="hero-copy">
        <div className="hero-eyebrow" data-hero-eyebrow><span /><span>A SMALL TOOL FOR YOUR NEXT BIG THING</span></div>
        <h1 data-hero-copy>Less busywork.<br />More <span>possibilities.</span><svg viewBox="0 0 370 18" aria-hidden="true"><path d="M3 12 Q160 -4 362 8 M60 17 Q210 5 330 13" /></svg></h1>
        <p className="hero-description" data-hero-copy>Your everyday tasks, a little easier. Free online tools for PDFs, images, resumes, and all the little things in between.</p>
        <div className="hero-actions" data-hero-copy><a href="#tool-directory" className="primary-action" data-magnetic>Find your tool <ArrowRight size={17} /></a><a href="#workflows" className="text-action">Not sure where to start? <ArrowUpRight size={16} /></a></div>
        <div className="hero-proof" data-hero-copy><span><Check size={15} /> Free to use</span><span><Check size={15} /> No installation</span><span><Check size={15} /> Made for real work</span></div>
      </div><HeroPlayground />
    </div></section>
    <div className="benefits-strip"><div className="safe-container"><span><Layers size={17} /><strong>{TOOLS.length} tools.</strong> One handy place.</span><span><ShieldCheck size={17} /> Local processing for many tasks</span><span><Zap size={17} /> Open. Create. Carry on.</span></div></div>
    <div className="tool-marquee" aria-hidden="true"><div className="marquee-track">{[...TOOLS, ...TOOLS].map((tool, index) => <span key={`${tool.id}-${index}`}>{tool.title}<i /></span>)}</div></div>
    <section className="stat-band" aria-label="ToolOut at a glance"><div className="safe-container stat-grid">
      <div className="stat" data-reveal><span className="stat-value" data-count={TOOLS.length}>{TOOLS.length}<em>+</em></span><span className="stat-label">tools, ready to use</span></div>
      <div className="stat" data-reveal><span className="stat-value" data-count={100}>100<em>%</em></span><span className="stat-label">free, no catch</span></div>
      <div className="stat" data-reveal><span className="stat-value">0</span><span className="stat-label">sign-ups required</span></div>
      <div className="stat" data-reveal><span className="stat-value">∞</span><span className="stat-label">little tasks handled</span></div>
    </div></section>

    <section id="tool-directory" className="safe-container directory-v2" aria-labelledby="directory-heading">
      <div className="section-heading"><div><span className="label-kicker">THE TOOLBOX</span><h2 id="directory-heading" data-split>What are we getting done today?</h2><p>Find the right tool. Make a little progress.</p></div><span className="collection-count"><span /> {TOOLS.length} free tools, ready when you are</span></div>
      <form className="directory-search" role="search" data-reveal onSubmit={event => { event.preventDefault(); document.getElementById("directory-results")?.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" }); }}><Search size={21} /><label htmlFor="directory-query" className="sr-only">Find a tool</label><input ref={search} id="directory-query" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try “compress image”, “resume”, or “PDF”" autoComplete="off" />{query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={18} /></button> : <kbd><Command size={12} /> K</kbd>}<button type="submit" className="search-submit">Search <ArrowRight size={15} /></button></form>
      {recentTools.length > 0 && <div className="recent-tools"><span><Clock3 size={14} /> Pick up where you left off</span>{recentTools.map(tool => <Link key={tool.id} href={tool.path}>{tool.title}<ArrowUpRight size={12} /></Link>)}</div>}
      <div className="directory-layout">
        <aside className="directory-sidebar" aria-label="Filter tools"><span className="filter-label" id="browse-heading">BROWSE BY CATEGORY</span><div className="category-filters">{CATEGORIES.filter(item => item.key !== "trending").map(item => { const Icon = item.icon; return <button type="button" key={item.key} onClick={() => selectCategory(item.key)} className={category === item.key ? "is-active" : ""} aria-pressed={category === item.key}><Icon size={17} /><span>{item.label}</span><small>{item.key === "all" ? TOOLS.length : TOOLS.filter(tool => tool.category === item.key).length}</small></button>; })}<button type="button" onClick={() => selectCategory("saved")} className={`saved-filter ${category === "saved" ? "is-active" : ""}`} aria-pressed={category === "saved"}><Bookmark size={17} /><span>Saved tools</span><small>{saved.length}</small></button></div><div className="sidebar-note"><Sparkles size={21} /><h3>Your own little toolbox.</h3><p>Bookmark the tools you love. They’ll be here next time.</p><Link href="/contact">Missing a tool? Tell us <ArrowUpRight size={13} /></Link></div></aside>
        <div className="directory-results" id="directory-results"><div className="results-toolbar"><p role="status" aria-live="polite"><strong>{category === "saved" ? "Your saved tools" : CATEGORIES.find(item => item.key === category)?.label || "All tools"}</strong><span>{filtered.length} {filtered.length === 1 ? "tool" : "tools"}{query ? ` matching “${query}”` : " to explore"}</span></p><label><span className="sr-only">Sort tools</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="recommended">Recommended</option><option value="az">Name: A–Z</option></select></label></div><div className="directory-grid">{filtered.map(tool => <ToolCard key={tool.id} tool={tool} />)}</div>{filtered.length === 0 && <div className="directory-empty"><Search size={30} /><h3>{category === "saved" && !query ? "Make this toolbox yours." : "No tools found just yet."}</h3><p>{category === "saved" && !query ? "Tap the bookmark on any tool to save it here." : "Try a shorter search, or explore all categories."}</p><button type="button" className="primary-action" onClick={() => { setQuery(""); setCategory("all"); window.history.replaceState(null, "", "/#tool-directory"); }}>Explore all tools <ArrowRight size={16} /></button></div>}<p className="storage-notice" role="status">{storageNotice}</p></div>
      </div>
    </section>

    <section className="flow-section" id="how-it-works" aria-labelledby="flow-heading"><div className="safe-container flow-grid">
      <div className="flow-visual">
        <span className="label-kicker">HOW IT WORKS</span>
        <h2 id="flow-heading" data-split>Three steps.<br />Barely a detour.</h2>
        <p>No accounts, no setup, no hunting through menus. Pick a tool and get on with your day.</p>
        <div className="flow-progress" aria-hidden="true"><span /></div>
        <a href="#tool-directory" className="primary-action" data-magnetic>Jump to the tools <ArrowRight size={16} /></a>
      </div>
      <ol className="flow-steps">
        {flowSteps.map((step, index) => <li className="flow-step" key={step.title}><span className="flow-index">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}
      </ol>
    </div></section>

    <section id="workflows" className="workflow-section"><div className="safe-container"><div className="section-heading"><div><span className="label-kicker">A GOOD PLACE TO START</span><h2 data-split>A few tools. A bigger difference.</h2><p>Little collections for the work you have in mind.</p></div></div><div className="workflow-grid" id="popular-tools">{workflows.map((workflow, index) => <m.article key={workflow.title} className={`workflow-card ${workflow.className}`} initial={false} whileInView={reduced ? undefined : { y: [12, 0] }} viewport={{ once: true, amount: .3 }} transition={{ duration: .5, delay: index * .07 }}><span className="label-kicker">{workflow.label}</span><h3>{workflow.title}</h3><p>{workflow.description}</p><div>{workflow.tools.map((id, i) => { const tool = TOOLS.find(item => item.id === id)!; return <Link key={id} href={tool.path}><span>0{i + 1}</span>{tool.title}<ArrowUpRight size={16} /></Link>; })}</div></m.article>)}</div></div></section>
    <section className="safe-container faq-section"><div><span className="label-kicker">GOOD TO KNOW</span><h2 data-split>Small questions.<br />Straight answers.</h2><p>Need a hand with something else?</p><Link href="/contact" className="text-action">Let’s help you out <ArrowUpRight size={16} /></Link></div><div className="home-faqs">{questions.map(item => <details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div></section>
    <section className="safe-container"><div className="closing-note" data-reveal><span className="closing-icon"><Zap size={29} /></span><div><h2>Your next task? Consider it started.</h2><p>Keep a few useful tools in your corner.</p></div><a href="#tool-directory" className="primary-action" data-magnetic>Explore the toolbox <ArrowRight size={16} /></a></div></section>
  </div>;
}
