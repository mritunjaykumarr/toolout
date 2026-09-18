"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Menu, Search, ShieldCheck, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const links = [
  { href: "/#tool-directory", label: "All tools" },
  { href: "/#browse-heading", label: "Browse" },
  { href: "/#popular-tools", label: "Popular" },
  { href: "/about", label: "About" },
];

export default function Header() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setMenuOpen(false);
    router.push(`/?q=${encodeURIComponent(term)}#tool-directory`);
  };

  return (
    <header
      className={`border-b border-slate-700/60 transition-colors ${
        menuOpen
          ? "fixed inset-0 z-[100] flex flex-col bg-[#07101c] overflow-hidden md:sticky md:inset-auto md:top-0 md:z-50 md:h-auto md:block md:bg-[#07101c]/90 md:backdrop-blur-xl"
          : "sticky top-0 z-50 bg-[#07101c]/90 backdrop-blur-xl"
      }`}
      style={menuOpen ? { backgroundColor: "#07101c" } : undefined}
    >
      {/* Indian Pride Responsive Announcement Banner */}
      {bannerVisible && (
        <aside
          aria-label="Made in India Announcement"
          className="relative z-50 border-b border-orange-500/20 bg-gradient-to-r from-orange-950/70 via-slate-900/90 to-emerald-950/70 backdrop-blur-md"
        >
          {/* Top Indian Tricolor Micro-Line */}
          <div className="h-[2.5px] w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />

          <div className="safe-container flex items-center justify-between gap-3 py-1.5 text-[11px] sm:text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 border border-slate-700 shadow-sm text-xs select-none">
                🇮🇳
              </span>
              <span className="font-semibold text-white truncate">
                Proudly Built in India{" "}
                <span className="hidden sm:inline font-normal text-slate-300">
                  • 100% Free &amp; Private Tools for Students, Aspirants &amp; Cyber Cafes
                </span>
              </span>
              <span className="hidden lg:inline-flex items-center rounded-full bg-gradient-to-r from-orange-500/20 via-white/10 to-emerald-500/20 border border-orange-400/30 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                #DigitalBharat
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/#tool-directory"
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-white transition-colors"
              >
                <span>Explore Bharat Tools</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
              <button
                type="button"
                onClick={() => setBannerVisible(false)}
                className="p-1 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
                aria-label="Dismiss banner"
                title="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>
      )}

      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-sky-200 focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950">Skip to content</a>
      <div className="safe-container flex h-[4.25rem] shrink-0 items-center justify-between gap-3">
        <Link href="/" className="group inline-flex shrink-0 items-center gap-2.5" aria-label="ToolOut home" onClick={() => setMenuOpen(false)}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-sky-200 to-sky-400 text-sm font-black tracking-tight text-slate-950 shadow-[0_5px_18px_-8px_rgba(115,202,255,.95)]">T</span>
          <span className="leading-none"><strong className="block text-[.95rem] font-bold tracking-[-.04em] text-white">ToolOut</strong><small className="mt-1 block text-[.58rem] font-semibold uppercase tracking-[.16em] text-slate-400">simple online tools</small></span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
          {links.map((link) => <Link key={link.label} href={link.href} className="text-[.78rem] font-medium text-slate-300 transition-colors hover:text-sky-200">{link.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <form onSubmit={submitSearch} className="flex h-9 w-48 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 transition-colors focus-within:border-sky-400 lg:w-56">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search tools" placeholder="Search tools" className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-500" />
          </form>
          <ThemeToggle />
          <Link href="/#tool-directory" className="btn-solid min-h-9 px-3 py-1.5 text-xs">Explore <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle className="h-11 w-11" />
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:border-slate-500 hover:text-white shrink-0 active:scale-95 cursor-pointer"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="flex-1 overflow-y-auto overscroll-contain border-t border-slate-700/70 bg-[#07101c] px-5 py-6 md:hidden"
          style={{ backgroundColor: "#07101c" }}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <form onSubmit={submitSearch} className="flex h-12 items-center gap-2 rounded-xl border border-slate-600 bg-slate-900 px-3 focus-within:border-sky-400">
            <Search className="h-4 w-4 text-sky-300" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a tool or task"
              className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </form>
          <nav className="mt-6 space-y-1" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-4 py-3.5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800"
              >
                {link.label}
                <ArrowRight className="h-4 w-4 text-slate-500" />
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-4 py-3.5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800"
            >
              Contact
              <ArrowRight className="h-4 w-4 text-slate-500" />
            </Link>
            <div className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium">
              <span className="text-slate-300">Theme</span>
              <ThemeToggle showLabel />
            </div>
          </nav>
          <div className="mt-8 rounded-xl border border-sky-300/15 bg-sky-400/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-100">
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              Your work stays yours
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-300">
              Most file processing happens directly in your browser.
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
