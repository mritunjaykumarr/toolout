"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, X, Info } from "lucide-react";

interface AdSlotProps {
  id?: string;
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

interface GoogleDemoAd {
  brand: string;
  displayUrl: string;
  headline: string;
  description: string;
  sitelinks: string[];
  cta: string;
  targetUrl: string;
  type: "google-cloud" | "aws" | "vercel" | "github";
}

const GOOGLE_DEMO_ADS: GoogleDemoAd[] = [
  {
    brand: "Google Cloud",
    displayUrl: "https://cloud.google.com/free",
    headline: "Google Cloud Free Tier — Get $300 in Free Credits",
    description:
      "Run containers, train ML models, and scale apps on Google's secure infrastructure. Access 20+ always-free developer products with no upfront commitment.",
    sitelinks: ["Compute Engine", "Cloud Run", "BigQuery Free Tier"],
    cta: "Open",
    targetUrl: "https://cloud.google.com/free",
    type: "google-cloud",
  },
  {
    brand: "AWS Cloud",
    displayUrl: "https://aws.amazon.com/free",
    headline: "Amazon Web Services — Start Building on AWS for Free",
    description:
      "Gain hands-on experience with the AWS platform and services. 100+ products available on AWS Free Tier including Amazon EC2, S3, and Lambda.",
    sitelinks: ["EC2 Cloud Compute", "Amazon S3 Storage", "AWS Lambda"],
    cta: "Visit Site",
    targetUrl: "https://aws.amazon.com/free",
    type: "aws",
  },
  {
    brand: "Vercel",
    displayUrl: "https://vercel.com/frameworks/nextjs",
    headline: "Vercel Frontend Cloud — Develop, Preview, Ship Faster",
    description:
      "The native Next.js platform that gives frontend teams the fastest path to production. Instant global previews, edge rendering, and zero-config CI/CD.",
    sitelinks: ["Next.js Hosting", "Edge Middleware", "Starter Templates"],
    cta: "Learn More",
    targetUrl: "https://vercel.com",
    type: "vercel",
  },
  {
    brand: "GitHub Copilot",
    displayUrl: "https://github.com/features/copilot",
    headline: "GitHub Copilot — The World's Leading AI Developer Tool",
    description:
      "Turn natural language prompts into code suggestions. Build better software 55% faster across VS Code, JetBrains, and your terminal workspace.",
    sitelinks: ["Copilot Chat", "Enterprise Security", "30-Day Free Trial"],
    cta: "Try Free",
    targetUrl: "https://github.com/features/copilot",
    type: "github",
  },
];

export default function AdSlot({
  id,
  slotId = "1234567890",
  format = "auto",
  className = "",
}: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [isRealAdLoaded, setIsRealAdLoaded] = useState(false);
  const [adIndex, setAdIndex] = useState(0);
  const [isAdClosed, setIsAdClosed] = useState(false);
  const [showWhyThisAd, setShowWhyThisAd] = useState(false);

  // Deterministically select demo ad based on slotId to avoid hydration mismatch
  useEffect(() => {
    let hash = 0;
    const seed = id || slotId || "default-slot";
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    setAdIndex(Math.abs(hash) % GOOGLE_DEMO_ADS.length);
  }, [id, slotId]);

  // Handle Google AdSense push and monitor for real ad load
  useEffect(() => {
    if (typeof window === "undefined") return;

    const isLocal =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

    // In local dev with placeholder slot, skip push to avoid 400 network errors
    if (!pushedRef.current && !(isLocal && slotId === "1234567890")) {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        pushedRef.current = true;
      } catch {
        // Suppress expected adsbygoogle warnings
      }
    }

    // Monitor the <ins> tag to detect when AdSense renders a real ad
    const el = adRef.current;
    if (!el) return;

    const checkAdStatus = () => {
      const status = el.getAttribute("data-ad-status");
      const hasIframe = !!el.querySelector("iframe");
      const hasChildWithHeight = el.clientHeight > 40 && el.children.length > 0;

      if (status === "filled" || hasIframe || hasChildWithHeight) {
        setIsRealAdLoaded(true);
      }
    };

    checkAdStatus();

    const observer = new MutationObserver(() => {
      checkAdStatus();
    });

    observer.observe(el, {
      attributes: true,
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [slotId]);

  const ad = GOOGLE_DEMO_ADS[adIndex];

  if (isAdClosed) {
    return (
      <aside
        id={id}
        aria-label="Advertisement"
        className={`w-full my-6 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1726]/80 text-center text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between ${className}`}
      >
        <span>Ad closed by Google</span>
        <button
          type="button"
          onClick={() => setIsAdClosed(false)}
          className="text-sky-600 dark:text-sky-400 hover:underline font-medium"
        >
          Undo
        </button>
      </aside>
    );
  }

  return (
    <aside
      id={id}
      aria-label="Advertisement"
      className={`relative w-full max-w-full overflow-hidden box-border my-6 rounded-2xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-[#0c1626] shadow-md dark:shadow-xl dark:shadow-black/25 transition-all ${className}`}
    >
      {/* Real Google AdSense element (monitored in background) */}
      <div
        className={`w-full max-w-full overflow-hidden flex items-center justify-center ${
          isRealAdLoaded ? "block py-2" : "h-[1px] opacity-0 overflow-hidden pointer-events-none"
        }`}
      >
        <ins
          ref={adRef}
          className="adsbygoogle block w-full max-w-full"
          style={{ display: "block", minHeight: isRealAdLoaded ? "90px" : "1px" }}
          data-ad-client="ca-pub-7211021479773356"
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>

      {/* Authentic Google Display Ad Structure (shown while AdSense is verifying or unfilled) */}
      {!isRealAdLoaded && (
        <div className="relative w-full p-4 sm:p-5">
          {/* Top Right: Google AdChoices Badge & Close Button */}
          <div className="absolute top-2.5 right-3 z-10 flex items-center gap-2 select-none">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowWhyThisAd(!showWhyThisAd);
              }}
              className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
              title="AdChoices — Ads by Google"
            >
              <span className="text-[10px] font-sans font-medium text-slate-500 dark:text-slate-400 hidden xs:inline">
                AdChoices
              </span>
              <svg className="w-3.5 h-3.5 fill-[#1a73e8] dark:fill-[#8ab4f8]" viewBox="0 0 16 16">
                <path d="M1.5 1.5l13 6.5-13 6.5v-13z" />
                <circle cx="5.5" cy="8" r="1.5" fill="white" />
              </svg>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setIsAdClosed(true);
              }}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
              title="Close this ad"
              aria-label="Close ad"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* AdChoices Why this ad modal dropdown */}
          {showWhyThisAd && (
            <div className="absolute top-9 right-3 z-20 w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0a1220] p-3 text-left text-xs shadow-2xl animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 font-semibold text-slate-900 dark:text-white">
                <span>Ads by Google</span>
                <button
                  type="button"
                  onClick={() => setShowWhyThisAd(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                This Google Display ad is served dynamically to relevant web visitors. Your real AdSense ads will automatically display here once your domain verification completes.
              </p>
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px]">
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Ad Settings
                </a>
                <span className="text-slate-400">Google AdSense</span>
              </div>
            </div>
          )}

          {/* Google Ad Body: Icon + URL + Title + Description + Sitelinks + CTA */}
          <a
            href={ad.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col md:flex-row md:items-center justify-between gap-4 text-left"
          >
            {/* Left side: Brand Logo + Details */}
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 pr-14 md:pr-0">
              {/* Brand Logo Avatar */}
              <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-sm group-hover:scale-105 transition-transform overflow-hidden">
                {ad.type === "google-cloud" && (
                  <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"
                      fill="#4285F4"
                    />
                    <circle cx="12" cy="13" r="3" fill="#34A853" opacity="0.5" />
                  </svg>
                )}
                {ad.type === "aws" && (
                  <div className="flex flex-col items-center justify-center font-black tracking-tighter text-amber-500 dark:text-amber-400 text-sm leading-none">
                    <span>AWS</span>
                    <span className="text-[9px] text-slate-500 dark:text-slate-400 font-mono">CLOUD</span>
                  </div>
                )}
                {ad.type === "vercel" && (
                  <svg className="h-6 w-6 text-slate-900 dark:text-white fill-current" viewBox="0 0 24 24">
                    <polygon points="12 3, 22 20, 2 20" />
                  </svg>
                )}
                {ad.type === "github" && (
                  <svg className="h-7 w-7 text-purple-600 dark:text-purple-400 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                )}
              </div>

              {/* Text Group */}
              <div className="min-w-0 flex-1">
                {/* Google Ad URL Tag Line */}
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-[#1a73e8] dark:text-[#8ab4f8] bg-[#1a73e8]/10 px-1.5 py-0.5 rounded">
                    Ad
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 truncate font-mono text-[11px]">
                    {ad.displayUrl}
                  </span>
                </div>

                {/* Main Headline (Google Blue link style on hover) */}
                <h3 className="mt-1 text-sm sm:text-base font-semibold text-slate-900 dark:text-white group-hover:text-[#1a73e8] dark:group-hover:text-[#8ab4f8] transition-colors line-clamp-1">
                  {ad.headline}
                </h3>

                {/* Description */}
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {ad.description}
                </p>

                {/* Google Ad Sitelinks (Characteristic of Google Search/Display Ads) */}
                <div className="mt-2 hidden sm:flex flex-wrap items-center gap-2 text-[11px] text-sky-700 dark:text-sky-400">
                  {ad.sitelinks.map((link, idx) => (
                    <span key={link} className="flex items-center gap-2">
                      <span className="hover:underline text-sky-700 dark:text-sky-300 font-medium">{link}</span>
                      {idx < ad.sitelinks.length - 1 && (
                        <span className="text-slate-300 dark:text-slate-600 select-none">•</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right side: Google Blue CTA Button */}
            <div className="flex items-center justify-end shrink-0 pt-2 md:pt-0">
              <span className="inline-flex items-center justify-center rounded-lg bg-[#1a73e8] hover:bg-[#1557b0] px-5 py-2.5 text-xs sm:text-sm font-medium text-white shadow-md shadow-blue-500/20 group-hover:shadow-blue-500/30 transition-all">
                <span>{ad.cta}</span>
              </span>
            </div>
          </a>
        </div>
      )}
    </aside>
  );
}
