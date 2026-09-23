"use client";

import React, { useState, useRef, useEffect, useMemo, useId, startTransition } from "react";
import { createPortal } from "react-dom";
import { fontPopoverPosition } from "@/lib/fontPopoverPosition";
import { Search, ChevronDown, Check, Clock, Sparkles, X } from "lucide-react";
import {
  PdfFont,
  FontCategory,
  FONT_CATEGORIES,
  getPdfFontById,
  filterPdfFonts,
} from "@/lib/pdfFontLibrary";
import { loadPdfFont } from "@/lib/pdfFontLoader";

interface FontPickerProps {
  value: string; // font ID
  onChange: (fontId: string) => void;
  className?: string;
  buttonClassName?: string;
  size?: "sm" | "md";
}

const RECENT_FONTS_KEY = "toolout_pdf_recent_fonts";
const DEFAULT_RECENT = ["inter", "roboto", "times-new-roman", "jetbrains-mono", "caveat"];

export default function FontPicker({
  value,
  onChange,
  className = "",
  buttonClassName = "",
  size = "sm",
}: FontPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FontCategory | "all">("all");
  const [recentFontIds, setRecentFontIds] = useState<string[]>(DEFAULT_RECENT);
  const [, setLoadedCount] = useState(0);

  const popupId = useId();
  const popupRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<React.CSSProperties>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentFont = useMemo(() => getPdfFontById(value), [value]);

  // Load recent fonts from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_FONTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          startTransition(() => setRecentFontIds(parsed.filter((id: unknown) => typeof id === "string").slice(0, 6)));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Ensure current font is loaded
  useEffect(() => {
    loadPdfFont(currentFont).then(() => {
      setLoadedCount((c) => c + 1);
    });
  }, [currentFont]);

  // Render outside the PDF canvas and toolbar clipping/stacking contexts.
  useEffect(() => {
    if (!isOpen) return;
    const reposition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const viewport = window.visualViewport;
      startTransition(() => setPosition(fontPopoverPosition(rect, {
        width: viewport?.width ?? window.innerWidth,
        height: viewport?.height ?? window.innerHeight,
        offsetTop: viewport?.offsetTop ?? 0,
        offsetLeft: viewport?.offsetLeft ?? 0,
      })));
    };
    const outside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node) && !popupRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setIsOpen(false); triggerRef.current?.focus(); }
      if (event.key === "Tab") {
        const focusable = popupRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input, [tabindex="0"]');
        if (!focusable?.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    reposition();
    const frame = requestAnimationFrame(() => searchInputRef.current?.focus());
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keys, true);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    window.visualViewport?.addEventListener("resize", reposition);
    window.visualViewport?.addEventListener("scroll", reposition);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keys, true);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      window.visualViewport?.removeEventListener("resize", reposition);
      window.visualViewport?.removeEventListener("scroll", reposition);
    };
  }, [isOpen]);

  const handleSelectFont = (font: PdfFont, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    onChange(font.id);
    loadPdfFont(font);

    // Update recents
    const updated = [font.id, ...recentFontIds.filter((id) => id !== font.id)].slice(0, 6);
    setRecentFontIds(updated);
    try {
      localStorage.setItem(RECENT_FONTS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const filteredFonts = useMemo(() => {
    return filterPdfFonts(searchQuery, activeCategory);
  }, [searchQuery, activeCategory]);

  const recentFonts = useMemo(() => {
    return recentFontIds
      .map((id) => getPdfFontById(id))
      .filter((f) => f && (!searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase())));
  }, [recentFontIds, searchQuery]);

  return (
    <div
      ref={containerRef}
      onMouseDown={(e) => e.stopPropagation()}
      className={`relative inline-block font-picker-container ${className}`}
    >
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? popupId : undefined}
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const viewport = window.visualViewport;
          setPosition(fontPopoverPosition(e.currentTarget.getBoundingClientRect(), {
            width: viewport?.width ?? window.innerWidth,
            height: viewport?.height ?? window.innerHeight,
            offsetTop: viewport?.offsetTop ?? 0,
            offsetLeft: viewport?.offsetLeft ?? 0,
          }));
          setIsOpen(!isOpen);
        }}
        className={`inline-flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-sky-500/15 border border-sky-500/30 hover:border-sky-400/50 text-white text-xs font-medium transition-all shadow-sm cursor-pointer group ${
          isOpen ? "ring-2 ring-sky-400/60 border-sky-400" : ""
        } ${size === "md" ? "min-h-11" : "min-h-9"} ${buttonClassName}`}
        title={`Selected Font: ${currentFont.name}`}
      >
        <span
          className="truncate max-w-[130px] sm:max-w-[160px] text-sky-200"
          style={{ fontFamily: currentFont.css }}
        >
          {currentFont.name}
        </span>
        <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 font-mono uppercase shrink-0">
          {currentFont.category}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-sky-300 transition-transform ${
            isOpen ? "rotate-180 text-sky-400" : ""
          }`}
        />
      </button>

      {/* Floating HUD Dropdown / Mobile Bottom Sheet */}
      {isOpen && createPortal(
        <>
          {/* Mobile Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs sm:hidden z-[1000]"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <div ref={popupRef} id={popupId} role="dialog" aria-modal="true" aria-label="Choose a PDF font" style={position} onMouseDown={event => event.stopPropagation()} className="font-picker-container font-picker-overlay rounded-2xl bg-[#071224] border border-sky-500/30 shadow-2xl overflow-hidden flex flex-col">

            
            {/* Mobile Sheet Pull Indicator */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-12 h-1.5 bg-slate-700/80 rounded-full" />
            </div>

            {/* Glowing Top Hairline */}
            <div className="h-[1px] bg-gradient-to-r from-transparent via-sky-400/70 to-transparent shrink-0" />

            {/* Search Header */}
            <div className="p-3 border-b border-sky-500/20 bg-slate-950/60 space-y-2.5 shrink-0">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Choose Typeface (100+ Fonts)</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                  aria-label="Close font picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-sky-400 absolute left-3 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  aria-label="Search PDF fonts"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filteredFonts.length > 0) {
                      e.preventDefault();
                      handleSelectFont(filteredFonts[0]);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setIsOpen(false);
                    }
                  }}
                  placeholder="Search 100+ fonts by name..."
                  className="w-full pl-8 pr-7 py-2 sm:py-1.5 rounded-xl bg-slate-900/90 border border-sky-500/30 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/50"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 text-slate-400 hover:text-white p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
                {FONT_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-2.5 py-1.5 sm:py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                        isActive
                          ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(56,189,248,0.4)]"
                          : "bg-slate-900/70 text-slate-400 border border-white/5 hover:text-white hover:border-sky-500/30"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Font List */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 space-y-3 divide-y divide-sky-500/15">
              
              {/* 1. Pinned Recently Used Section (when no search query or matches query) */}
              {recentFonts.length > 0 && (
                <div className="space-y-1.5 pb-2">
                  <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono text-sky-400 uppercase tracking-wider">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Recently Used</span>
                    </span>
                    <span className="text-slate-500">{recentFonts.length} saved</span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {recentFonts.map((font) => {
                      const isSelected = font.id === currentFont.id;
                      return (
                        <button
                          key={`recent-${font.id}`}
                          type="button"
                          onMouseEnter={() => loadPdfFont(font)}
                          onClick={(e) => handleSelectFont(font, e)}
                          className={`p-2.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-all border cursor-pointer ${
                            isSelected
                              ? "bg-sky-500/20 border-sky-400 text-white shadow-sm"
                              : "bg-slate-900/40 border-white/5 hover:bg-sky-500/10 hover:border-sky-500/30 text-slate-300"
                          }`}
                        >
                          <div className="min-w-0 pr-1">
                            <p
                              className="text-sm truncate leading-snug"
                              style={{ fontFamily: font.css }}
                            >
                              {font.name}
                            </p>
                            <span className="text-[9px] text-slate-500 uppercase font-mono">
                              {font.category}
                            </span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Main Font List */}
              <div className="space-y-1 pt-2">
                <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                  <span>
                    {activeCategory === "all" ? "All Fonts Catalog" : `${activeCategory} fonts`}
                  </span>
                  <span className="text-sky-400 font-bold">{filteredFonts.length} options</span>
                </div>

                {filteredFonts.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs space-y-1">
                    <p>No fonts match &quot;{searchQuery}&quot;</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveCategory("all");
                      }}
                      className="text-sky-400 underline hover:text-sky-300 text-[11px]"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {filteredFonts.map((font) => {
                      const isSelected = font.id === currentFont.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onMouseEnter={() => loadPdfFont(font)}
                          onClick={(e) => handleSelectFont(font, e)}
                          className={`w-full px-3 py-2.5 min-h-[44px] rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer ${
                            isSelected
                              ? "bg-gradient-to-r from-sky-500/20 to-blue-500/20 border border-sky-400/80 text-white shadow-sm"
                              : "hover:bg-sky-500/10 hover:border-sky-500/30 border border-transparent text-slate-300 hover:text-white"
                          }`}
                        >
                          <div className="min-w-0 flex-1 pr-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="text-base truncate leading-snug group-hover:text-sky-200"
                                style={{ fontFamily: font.css }}
                              >
                                {font.name}
                              </span>
                              {font.isSystem && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                                  System
                                </span>
                              )}
                            </div>
                            <p
                              className="text-xs text-slate-500 truncate mt-0.5"
                              style={{ fontFamily: font.css }}
                            >
                              The quick brown fox jumps over the lazy dog
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] text-slate-500 font-mono uppercase hidden sm:inline">
                              {font.category}
                            </span>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-sky-400 flex items-center justify-center text-slate-950">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* Footer stats / helper */}
            <div className="px-3 py-2 bg-slate-950/80 border-t border-sky-500/20 flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
              <span className="flex items-center gap-1 text-sky-300">
                <Sparkles className="w-3 h-3 text-sky-400" />
                <span>100% Client-Side Vector Text</span>
              </span>
              <span>Auto-detects matching PDF fonts</span>
            </div>

          </div>
        </>, document.body
      )}
    </div>
  );
}
