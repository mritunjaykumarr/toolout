"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useId,
  startTransition,
} from "react";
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
  value: string;
  onChange: (fontId: string) => void;
  className?: string;
  buttonClassName?: string;
  size?: "sm" | "md";
}

const RECENT_FONTS_KEY = "toolout_pdf_recent_fonts";
const DEFAULT_RECENT = [
  "inter",
  "roboto",
  "times-new-roman",
  "jetbrains-mono",
  "caveat",
];

export default function FontPicker({
  value,
  onChange,
  className = "",
  buttonClassName = "",
  size = "sm",
}: FontPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FontCategory | "all">(
    "all"
  );
  const [recentFontIds, setRecentFontIds] = useState<string[]>(DEFAULT_RECENT);
  const [, setLoadedCount] = useState(0);

  const popupId = useId();
  const popupRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<React.CSSProperties>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentFont = useMemo(() => getPdfFontById(value), [value]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_FONTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          startTransition(() =>
            setRecentFontIds(
              parsed.filter((id: unknown) => typeof id === "string").slice(0, 6)
            )
          );
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadPdfFont(currentFont).then(() => {
      setLoadedCount((c) => c + 1);
    });
  }, [currentFont]);

  useEffect(() => {
    if (!isOpen) return;
    const reposition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const viewport = window.visualViewport;
      startTransition(() =>
        setPosition(
          fontPopoverPosition(rect, {
            width: viewport?.width ?? window.innerWidth,
            height: viewport?.height ?? window.innerHeight,
            offsetTop: viewport?.offsetTop ?? 0,
            offsetLeft: viewport?.offsetLeft ?? 0,
          })
        )
      );
    };
    const outside = (event: PointerEvent) => {
      if (
        !containerRef.current?.contains(event.target as Node) &&
        !popupRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
      if (event.key === "Tab") {
        const focusable = popupRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input, [tabindex="0"]'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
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

    const updated = [
      font.id,
      ...recentFontIds.filter((id) => id !== font.id),
    ].slice(0, 6);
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
      .filter(
        (f) =>
          f &&
          (!searchQuery ||
            f.name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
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
          setPosition(
            fontPopoverPosition(e.currentTarget.getBoundingClientRect(), {
              width: viewport?.width ?? window.innerWidth,
              height: viewport?.height ?? window.innerHeight,
              offsetTop: viewport?.offsetTop ?? 0,
              offsetLeft: viewport?.offsetLeft ?? 0,
            })
          );
          setIsOpen(!isOpen);
        }}
        className={`inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-2)] border-[1.5px] border-[var(--border)] text-[var(--text)] text-xs font-semibold transition-all cursor-pointer group ${
          isOpen ? "ring-2 ring-[var(--focus)]" : ""
        } ${size === "md" ? "min-h-11" : "min-h-9"} ${buttonClassName}`}
        style={{ boxShadow: "2px 2px 0 var(--shadow-hard)" }}
        title={`Selected Font: ${currentFont.name}`}
      >
        <span
          className="truncate max-w-[130px] sm:max-w-[160px] text-[var(--text)]"
          style={{ fontFamily: currentFont.css }}
        >
          {currentFont.name}
        </span>
        <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-soft)] text-[var(--text-2)] font-mono uppercase shrink-0">
          {currentFont.category}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[var(--text-2)] group-hover:text-[var(--accent)] transition-transform ${
            isOpen ? "rotate-180 text-[var(--accent)]" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Floating Dropdown / Mobile Sheet */}
      {isOpen &&
        createPortal(
          <>
            <div
              className="fixed inset-0 bg-[var(--text)]/45 sm:hidden z-[1000] print:hidden"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            <div
              ref={popupRef}
              id={popupId}
              role="dialog"
              aria-modal="true"
              aria-label="Choose a PDF font"
              style={{
                ...position,
                boxShadow: "6px 6px 0 var(--shadow-hard)",
              }}
              onMouseDown={(event) => event.stopPropagation()}
              className="font-picker-container rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-[var(--text)] overflow-hidden flex flex-col print:hidden"
            >
              {/* Mobile Sheet Pull Indicator */}
              <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0 bg-[var(--surface-2)]">
                <div className="w-12 h-1.5 bg-[var(--border-soft)] rounded-full" />
              </div>

              {/* Search Header */}
              <div className="p-3.5 border-b border-[var(--border-soft)] bg-[var(--surface-2)] space-y-2.5 shrink-0">
                <div className="flex items-center justify-between pb-0.5">
                  <span className="text-xs font-bold text-[var(--text)] flex items-center gap-1.5">
                    Choose Typeface (100+ Fonts)
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded-lg text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface)] cursor-pointer"
                    aria-label="Close font picker"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative flex items-center">
                  <Search
                    className="w-3.5 h-3.5 text-[var(--accent)] absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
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
                    className="w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--input)] border-[1.5px] border-[var(--border-soft)] focus:border-[var(--border)] text-[var(--text)] text-xs placeholder:text-[var(--text-3)] focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 text-[var(--text-2)] hover:text-[var(--text)] p-0.5 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Category Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {FONT_CATEGORIES.map((cat) => {
                    const isActive = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                          isActive
                            ? "bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]"
                            : "bg-[var(--surface)] text-[var(--text-2)] border-[var(--border-soft)] hover:text-[var(--text)] hover:border-[var(--border)]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Font List */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2.5 space-y-3 divide-y divide-[var(--border-soft)] bg-[var(--surface)]">
                {/* 1. Pinned Recently Used Section */}
                {recentFonts.length > 0 && (
                  <div className="space-y-1.5 pb-2.5">
                    <div className="px-2 py-1 flex items-center justify-between text-xs font-mono font-semibold text-[var(--accent)] uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Recently Used</span>
                      </span>
                      <span className="text-[var(--text-3)]">
                        {recentFonts.length} saved
                      </span>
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
                            className={`p-2.5 min-h-[44px] rounded-xl text-left flex items-center justify-between transition-all border-[1.5px] cursor-pointer ${
                              isSelected
                                ? "bg-[var(--accent-soft)] border-[var(--border)] text-[var(--text)]"
                                : "bg-[var(--surface-2)] border-[var(--border-soft)] hover:border-[var(--border)] text-[var(--text)]"
                            }`}
                          >
                            <div className="min-w-0 pr-1">
                              <p
                                className="text-sm truncate leading-snug"
                                style={{ fontFamily: font.css }}
                              >
                                {font.name}
                              </p>
                              <span className="text-xs text-[var(--text-3)] uppercase font-mono">
                                {font.category}
                              </span>
                            </div>
                            {isSelected && (
                              <Check
                                className="w-3.5 h-3.5 text-[var(--accent)] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Main Font List */}
                <div className="space-y-1.5 pt-2.5">
                  <div className="px-2 py-1 flex items-center justify-between text-xs font-mono text-[var(--text-2)] uppercase tracking-wider">
                    <span>
                      {activeCategory === "all"
                        ? "All Fonts Catalog"
                        : `${activeCategory} fonts`}
                    </span>
                    <span className="text-[var(--accent)] font-bold">
                      {filteredFonts.length} options
                    </span>
                  </div>

                  {filteredFonts.length === 0 ? (
                    <div className="text-center py-6 text-[var(--text-2)] text-xs space-y-2">
                      <p>No fonts match &quot;{searchQuery}&quot;</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setActiveCategory("all");
                        }}
                        className="theme-link text-xs cursor-pointer bg-transparent border-0 p-0"
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredFonts.map((font) => {
                        const isSelected = font.id === currentFont.id;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            onMouseEnter={() => loadPdfFont(font)}
                            onClick={(e) => handleSelectFont(font, e)}
                            className={`w-full px-3 py-2.5 min-h-[44px] rounded-xl flex items-center justify-between text-left transition-all group cursor-pointer border ${
                              isSelected
                                ? "bg-[var(--accent-soft)] border-[var(--border)] text-[var(--text)]"
                                : "border-transparent hover:bg-[var(--surface-2)] hover:border-[var(--border-soft)] text-[var(--text)]"
                            }`}
                          >
                            <div className="min-w-0 flex-1 pr-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="text-base truncate leading-snug"
                                  style={{ fontFamily: font.css }}
                                >
                                  {font.name}
                                </span>
                                {font.isSystem && (
                                  <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-soft)] text-[var(--text-2)] font-mono">
                                    System
                                  </span>
                                )}
                              </div>
                              <p
                                className="text-xs text-[var(--text-2)] truncate mt-0.5"
                                style={{ fontFamily: font.css }}
                              >
                                The quick brown fox jumps over the lazy dog
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs text-[var(--text-3)] font-mono uppercase hidden sm:inline">
                                {font.category}
                              </span>
                              {isSelected && (
                                <div className="w-5 h-5 rounded-full bg-[var(--accent)] flex items-center justify-center text-[var(--accent-text-on)]">
                                  <Check
                                    className="w-3 h-3 stroke-[3]"
                                    aria-hidden="true"
                                  />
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
              <div className="px-3.5 py-2.5 bg-[var(--surface-2)] border-t border-[var(--border-soft)] flex items-center justify-between text-xs font-mono text-[var(--text-2)] shrink-0">
                <span className="flex items-center gap-1.5 text-[var(--text)] font-semibold">
                  <Sparkles
                    className="w-3.5 h-3.5 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>Client-Side Vector Text</span>
                </span>
                <span className="hidden sm:inline">
                  Auto-matches PDF fonts
                </span>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
