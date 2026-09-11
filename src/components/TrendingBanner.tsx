"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, Play, Sparkles, Flame,
  CheckCircle2, ArrowRight, Pause
} from "lucide-react";

export interface TrendingToolSlide {
  id: string;
  rank: string;
  rankNum: string;
  title: string;
  tagline: string;
  desc: string;
  category: string;
  accentGradient: string;
  borderColor: string;
  badgeBg: string;
  glowColor: string;
  image: string;
  path: string;
  highlights: string[];
  stats: string;
}

export const TRENDING_TOOLS: TrendingToolSlide[] = [
  {
    id: "resume-builder",
    rank: "⭐ #1 CAREER ESSENTIAL",
    rankNum: "01",
    title: "ATS Friendly Resume Builder",
    tagline: "99% Workday & Greenhouse Parser Pass Rate",
    desc: "Build a job-winning, recruiter-approved resume formatted to pass Workday, Greenhouse, Taleo, and Lever ATS parsers. Live optimization meter and instant clean PDF download.",
    category: "Career & Resume",
    accentGradient: "from-emerald-400 via-teal-500 to-cyan-500",
    borderColor: "border-emerald-500/40",
    badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    glowColor: "rgba(16, 185, 129, 0.35)",
    image: "/banners/trending-resume.jpg",
    path: "/tools/resume-builder",
    highlights: ["99% Parser Pass Rate", "Real-Time ATS Meter", "Clean Harvard Format"],
    stats: "99% Pass Rate • 100% Free"
  },
  {
    id: "pdf-editor",
    rank: "🔥 #2 TRENDING TODAY",
    rankNum: "02",
    title: "Interactive PDF Editor & Digital Signer",
    tagline: "The Complete Client-Side PDF Workspace",
    desc: "Edit existing PDF text directly in your browser, draw signatures, blackout sensitive data, and export signed PDFs with zero server uploads.",
    category: "PDF & Documents",
    accentGradient: "from-rose-500 via-red-500 to-amber-500",
    borderColor: "border-rose-500/40",
    badgeBg: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    glowColor: "rgba(244, 63, 94, 0.35)",
    image: "/banners/trending-pdf.jpg",
    path: "/tools/pdf-editor",
    highlights: ["Zero Server Uploads", "Edit Existing Text", "Digital Signatures"],
    stats: "100% Client-Side • Instant Export"
  },
  {
    id: "image-resizer",
    rank: "⚡ #3 MOST POPULAR UTILITY",
    rankNum: "03",
    title: "Image Compressor & Resizer Studio",
    tagline: "Up to 80% Reduction With Zero Quality Loss",
    desc: "Shrink JPEG, PNG & WebP images by up to 80% with real-time compression slider preview, dimension scaling, and zero upload limits.",
    category: "Media & Graphics",
    accentGradient: "from-purple-500 via-violet-500 to-indigo-500",
    borderColor: "border-purple-500/40",
    badgeBg: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    glowColor: "rgba(168, 85, 247, 0.35)",
    image: "/banners/trending-image.jpg",
    path: "/tools/image-resizer",
    highlights: ["Up to 80% Savings", "WebP, JPG & PNG", "Multi-file Batch"],
    stats: "80% Size Reduction • Real-time Slider"
  },
  {
    id: "recruiter-matcher",
    rank: "🎯 #4 AI CAREER TOOL",
    rankNum: "04",
    title: "Recruiter ATS Matcher & Resume Scorer",
    tagline: "Intelligent Job Description Fit Analysis",
    desc: "AI-powered keyword matching against modern ATS algorithms. Discover matched skills, identify missing requirements, and generate tailored elevator pitches.",
    category: "AI & Career",
    accentGradient: "from-amber-500 via-orange-500 to-rose-500",
    borderColor: "border-amber-500/40",
    badgeBg: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    glowColor: "rgba(245, 158, 11, 0.35)",
    image: "/banners/trending-ats.jpg",
    path: "/tools/recruiter-matcher",
    highlights: ["98% Score Accuracy", "ATS Keyword Audit", "Custom Elevator Pitch"],
    stats: "Live Compatibility Gauge • Instant Report"
  },
  {
    id: "file-converter",
    rank: "🚀 #5 ULTRA-FAST CONVERSION",
    rankNum: "05",
    title: "Word (.docx) & Document Converter",
    tagline: "Instant Client-Side Document Transformation",
    desc: "Convert Microsoft Word documents (.docx) to PDF with clean layout or extract PDF to Word without needing MS Office installed.",
    category: "Converters",
    accentGradient: "from-cyan-500 via-sky-500 to-blue-600",
    borderColor: "border-cyan-500/40",
    badgeBg: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    glowColor: "rgba(6, 182, 212, 0.35)",
    image: "/banners/trending-converter.jpg",
    path: "/tools/file-converter",
    highlights: ["DOCX ⇄ PDF", "Formatted Layout", "100% Private Engine"],
    stats: "Ultrasonic Speed • 100% Private"
  },
  {
    id: "bulk-mailer",
    rank: "📬 #6 EMAIL AUTOMATION",
    rankNum: "06",
    title: "Bulk Email Sender (Official Gmail API)",
    tagline: "High-Delivery Cold Mail Campaign Dispatcher",
    desc: "Direct Gmail API integration with official Google OAuth2. Send personalized cold email batches with custom variables and 0% tracking risk.",
    category: "Automation",
    accentGradient: "from-emerald-500 via-teal-500 to-cyan-500",
    borderColor: "border-emerald-500/40",
    badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    glowColor: "rgba(16, 185, 129, 0.35)",
    image: "/banners/trending-mailer.jpg",
    path: "/tools/bulk-mailer",
    highlights: ["Official Gmail OAuth2", "Custom CSV Variables", "Delivery Telemetry"],
    stats: "10,000+ Sent • OAuth2 Verified"
  }
];

export default function TrendingBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const current = TRENDING_TOOLS[currentIndex];

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % TRENDING_TOOLS.length);
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + TRENDING_TOOLS.length) % TRENDING_TOOLS.length);
  }, []);

  // Auto-play timer (6 seconds)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      handleNext();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrev, handleNext]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;
    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <section
      id="trending-banner"
      aria-label="Trending Tools Billboard"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-[#030303] border-b border-white/[0.08]"
    >
      {/* Background Ambient Glow */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full blur-3xl opacity-20 pointer-events-none transition-colors duration-1000"
        style={{ backgroundColor: current.glowColor }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 relative z-10">
        
        {/* Top Header Bar inside Banner */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Flame className="w-3.5 h-3.5 animate-pulse" />
            </span>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-300 font-bold">
              Featured &amp; Trending Tools
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-mono text-zinc-400">
              Top Ranked Billboard
            </span>
          </div>

          {/* Navigation Controls: Previous / Next & Pause Indicator */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white transition-colors"
              title={isPaused ? "Resume auto-play" : "Pause auto-play"}
              aria-label={isPaused ? "Resume auto-play" : "Pause auto-play"}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            {/* Previous Button */}
            <button
              onClick={handlePrev}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 text-white transition-all hover:scale-105 active:scale-95 shadow-md"
              aria-label="Previous trending tool"
              title="Previous trending tool (←)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Slide Counter */}
            <div className="text-xs font-mono text-zinc-400 px-2 select-none">
              <span className="text-white font-bold">{currentIndex + 1}</span>
              <span className="text-zinc-600"> / </span>
              <span>{TRENDING_TOOLS.length}</span>
            </div>

            {/* Next Button */}
            <button
              onClick={handleNext}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 text-white transition-all hover:scale-105 active:scale-95 shadow-md"
              aria-label="Next trending tool"
              title="Next trending tool (→)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Movie-Style Billboard Card */}
        <div className={`relative rounded-2xl md:rounded-3xl border ${current.borderColor} bg-gradient-to-b from-white/[0.03] to-white/[0.01] p-4 sm:p-6 lg:p-8 overflow-hidden transition-all duration-500 shadow-2xl backdrop-blur-xl`}>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-6 space-y-4 text-left order-2 lg:order-1">
              
              {/* Category & Rank Badge */}
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border shadow-sm ${current.badgeBg}`}>
                  <span>{current.rank}</span>
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  {current.category}
                </span>
              </div>

              {/* Title with Gradient Polish */}
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                {current.title}
              </h2>

              {/* Sub-headline / Tagline */}
              <div className="text-xs sm:text-sm font-semibold text-zinc-300">
                {current.tagline}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl">
                {current.desc}
              </p>

              {/* Highlights Chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {current.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[11px] font-medium text-zinc-300"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>{h}</span>
                  </span>
                ))}
              </div>

              {/* CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href={current.path}
                  className="btn-solid text-sm py-2.5 px-6 font-bold tracking-tight inline-flex items-center gap-2 group"
                >
                  <Play className="w-4 h-4 fill-black text-black group-hover:scale-110 transition-transform" />
                  <span>Launch Tool Now</span>
                  <ArrowRight className="w-4 h-4 ml-1 opacity-70 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/#tools-directory"
                  className="btn-ghost text-xs py-2.5 px-4 text-zinc-400 hover:text-white"
                >
                  <span>Browse All 15+ Tools</span>
                </Link>
              </div>

            </div>

            {/* Right Artwork / Visual Poster ("and their image") */}
            <div className="lg:col-span-6 relative order-1 lg:order-2 group">
              
              <Link href={current.path} className="block relative focus:outline-none">
                {/* Visual Frame */}
                <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden border border-white/15 bg-black/60 shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]">
                  
                  {/* The Cinematic Banner Image */}
                  <Image
                    src={current.image}
                    alt={`${current.title} — ToolOut Trending Banner`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                    className="object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Gradient Vignettes for cinematic movie effect */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none hidden lg:block" />

                  {/* Live Overlay Badge */}
                  <div className="absolute top-3 right-3 z-10">
                    <span className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/20 text-[11px] font-mono text-zinc-200 shadow-lg flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>LIVE TOOL</span>
                    </span>
                  </div>

                  {/* Rank Stamp on Image */}
                  <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/20 font-mono font-black text-sm text-white shadow-lg">
                      {current.rankNum}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-300 bg-black/60 backdrop-blur-sm px-2 py-1 rounded border border-white/10">
                      {current.stats}
                    </span>
                  </div>

                  {/* Hover Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
                    <div className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-2xl transform scale-90 group-hover:scale-100 transition-transform">
                      <Play className="w-6 h-6 fill-black text-black ml-1" />
                    </div>
                  </div>

                </div>
              </Link>

            </div>

          </div>

          {/* Bottom Thumbnail Strip / Movie Poster Carousel */}
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="text-zinc-500 font-mono text-[11px] uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Jump to Trending Title</span>
              </span>
              <div className="flex items-center gap-1.5">
                {TRENDING_TOOLS.map((tool, idx) => (
                  <button
                    key={tool.id}
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Jump to slide ${idx + 1}: ${tool.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentIndex === idx
                        ? "w-7 bg-white"
                        : "w-2 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Quick Switcher Thumbnails */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {TRENDING_TOOLS.map((t, idx) => {
                const isActive = currentIndex === idx;
                return (
                  <button
                    key={t.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`group relative text-left p-2 rounded-xl transition-all border ${
                      isActive
                        ? "bg-white/[0.08] border-white/30 shadow-lg scale-[1.02]"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.05] hover:border-white/20 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="relative w-12 h-8 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-black">
                        <Image
                          src={t.image}
                          alt={t.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                          <span className={isActive ? "text-white font-bold" : "text-zinc-500"}>
                            #{idx + 1}
                          </span>
                          <span className="truncate">{t.category}</span>
                        </div>
                        <div className="text-xs font-semibold text-white truncate group-hover:text-zinc-200">
                          {t.title.split(" ")[0]} {t.title.split(" ")[1]}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
