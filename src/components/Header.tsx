"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, Menu, X, ArrowRight, Sparkles, Layers, ShieldCheck, Flame, MessageSquare } from "lucide-react";
import TrendingBanner from "./TrendingBanner";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";

  // Close mobile menu on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsMobileMenuOpen(false);
    router.push(`/?q=${encodeURIComponent(searchQuery.trim())}#tools-directory`);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#050505]/90 backdrop-blur-md border-b border-white/[0.08] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left: ToolOut Logo */}
          <Link 
            href="/" 
            className="inline-flex items-center gap-2.5 group text-decoration-none focus:outline-none shrink-0"
            aria-label="ToolOut Home"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-white via-zinc-100 to-zinc-300 text-black flex items-center justify-center font-black text-sm tracking-tight shadow-md transition-transform group-hover:scale-105">
              T
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-zinc-200 transition-colors">
                TOOLOUT
              </span>
              <span className="text-xs text-zinc-500 font-medium">
                .online
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400">
            <Link 
              href="/#trending-banner" 
              className="hover:text-white transition-colors py-1 flex items-center gap-1.5 text-amber-400 font-semibold"
            >
              <Flame className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              <span>Trending</span>
            </Link>
            <Link 
              href="/#tools-directory" 
              className="hover:text-white transition-colors py-1"
            >
              Tools
            </Link>
            <Link 
              href="/#categories" 
              className="hover:text-white transition-colors py-1"
            >
              Categories
            </Link>
            <Link 
              href="/#popular-tools" 
              className="hover:text-white transition-colors py-1 flex items-center gap-1"
            >
              <span>Popular</span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            </Link>
            <Link 
              href="/about" 
              className="hover:text-white transition-colors py-1"
            >
              About
            </Link>
            <Link 
              href="/contact" 
              className="hover:text-white transition-colors py-1"
            >
              Contact
            </Link>
          </nav>

        {/* Right: Search & Action CTA (Desktop) */}
        <div className="hidden md:flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search 15+ tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-48 lg:w-56 pl-8 pr-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.08] transition-all font-sans"
            />
          </form>

          <Link
            href="/#tools-directory"
            className="btn-solid text-xs py-1.5 px-3.5 min-h-0"
          >
            <span>Explore Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile: Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-300 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-black/95 backdrop-blur-xl border-b border-white/10 flex flex-col justify-between overflow-y-auto p-5 animate-in fade-in slide-in-from-top-4 duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="space-y-6">
            {/* Mobile Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search PDF, images, tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
                autoFocus
              />
            </form>

            {/* Navigation Links */}
            <nav className="flex flex-col space-y-1">
              <Link
                href="/#trending-banner"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>Trending Tools Billboard</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/30 text-amber-300 text-[10px] font-mono font-bold">TOP 5</span>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </Link>

              <Link
                href="/#tools-directory"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium text-white hover:bg-white/[0.06] transition-colors"
              >
                <span>Tools Directory</span>
                <ArrowRight className="w-4 h-4 text-zinc-500" />
              </Link>

              <Link
                href="/#categories"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium text-white hover:bg-white/[0.06] transition-colors"
              >
                <span>Tool Categories</span>
                <Layers className="w-4 h-4 text-zinc-500" />
              </Link>

              <Link
                href="/#popular-tools"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium text-white hover:bg-white/[0.06] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span>Popular Tools</span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[10px] font-mono font-bold">HOT</span>
                </div>
                <Sparkles className="w-4 h-4 text-zinc-500" />
              </Link>

              <Link
                href="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium text-white hover:bg-white/[0.06] transition-colors"
              >
                <span>About ToolOut</span>
                <ShieldCheck className="w-4 h-4 text-zinc-500" />
              </Link>

              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium text-white hover:bg-white/[0.06] transition-colors"
              >
                <span>Contact Us</span>
                <MessageSquare className="w-4 h-4 text-blue-400" />
              </Link>

              <Link
                href="/privacy"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                <span>Privacy Architecture</span>
                <span className="text-xs text-emerald-400 font-mono">0% Uploads</span>
              </Link>
            </nav>
          </div>

          {/* Mobile Footer CTA */}
          <div className="pt-6 border-t border-white/10 space-y-3">
            <Link
              href="/#tools-directory"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full py-3.5 rounded-xl bg-white text-black font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <span>Explore All Tools</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <div className="text-center text-[11px] font-mono text-zinc-500">
              100% Client-Side Engine • No Account Required
            </div>
          </div>
        </div>
      )}
    </header>

    {/* Movie-Style Trending Tools Billboard Carousel */}
    {isHome && <TrendingBanner />}
  </>
  );
}
