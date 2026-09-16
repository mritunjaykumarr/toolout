"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, CheckCircle2, RefreshCw, AlertCircle, Lock } from "lucide-react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string;
          theme?: "auto" | "light" | "dark";
          callback?: (token: string) => void;
          "error-callback"?: (error?: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
      reset?: (widgetId: string) => void;
      remove?: (widgetId: string) => void;
    };
    onloadTurnstileCallback?: () => void;
  }
}

const STORAGE_KEY = "toolout_turnstile_verified";
const TEST_SITE_KEY = "1x00000000000000000000AA"; // Cloudflare official test key (always passes)

// High SEO Optimization: Never block search engine bots, web crawlers, or Lighthouse from indexing tools!
function isSearchBot(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent.toLowerCase();
  return (
    /googlebot|bingbot|yandex|baiduspider|duckduckbot|slurp|twitterbot|facebookexternalhit|linkedinbot|embedly|quora link preview|showyoubot|outbrain|pinterest|slackbot|vkshare|w3c_validator|chrome-lighthouse|headlesschrome/i.test(
      ua
    )
  );
}

export default function TurnstileGate() {
  const [mounted, setMounted] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isLoadingScript, setIsLoadingScript] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fadingOut, setFadingOut] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const renderedRef = useRef(false);

  const siteKey =
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY || TEST_SITE_KEY;

  // Check verification on mount
  useEffect(() => {
    setMounted(true);

    // 1. Search engine bots & Lighthouse bypass immediately to protect 100% crawlability & SEO rankings
    if (isSearchBot()) {
      setIsVerified(true);
      setShowModal(false);
      return;
    }

    try {
      const verified = sessionStorage.getItem(STORAGE_KEY) === "true";
      if (verified) {
        setIsVerified(true);
        setShowModal(false);
      } else {
        setShowModal(true);
      }
    } catch {
      // If sessionStorage is disabled (e.g. privacy sandbox), show modal
      setShowModal(true);
    }
  }, []);

  // Lock body scroll while modal is visible
  useEffect(() => {
    if (showModal && !isVerified) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showModal, isVerified]);

  // Render Turnstile widget once modal is shown
  useEffect(() => {
    if (!mounted || !showModal || isVerified) return;

    let timeoutId: NodeJS.Timeout;

    const renderWidget = () => {
      if (!window.turnstile || !containerRef.current || renderedRef.current) return;

      try {
        renderedRef.current = true;
        const isDark = document.documentElement.classList.contains("dark");
        const widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: isDark ? "dark" : "light",
          callback: () => {
            setIsLoadingScript(false);
            setIsVerified(true);
            setFadingOut(true);
            try {
              sessionStorage.setItem(STORAGE_KEY, "true");
            } catch {
              // ignore storage errors
            }

            // Smoothly close after user sees the verified state
            setTimeout(() => {
              setShowModal(false);
            }, 650);
          },
          "error-callback": () => {
            setIsLoadingScript(false);
            setErrorMsg("Verification encountered an issue. Please retry below.");
          },
          "expired-callback": () => {
            if (widgetIdRef.current && window.turnstile?.reset) {
              window.turnstile.reset(widgetIdRef.current);
            }
          },
        });

        widgetIdRef.current = widgetId;
        setIsLoadingScript(false);
      } catch (err) {
        console.error("Turnstile render error:", err);
        setIsLoadingScript(false);
        setErrorMsg("Failed to initialize security verification.");
      }
    };

    // If turnstile script already loaded on window
    if (window.turnstile) {
      renderWidget();
    } else {
      // Dynamically load Turnstile script
      const scriptId = "cloudflare-turnstile-script";
      let script = document.getElementById(scriptId) as HTMLScriptElement | null;

      window.onloadTurnstileCallback = () => {
        renderWidget();
      };

      if (!script) {
        script = document.createElement("script");
        script.id = scriptId;
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onloadTurnstileCallback";
        script.async = true;
        script.defer = true;
        script.onerror = () => {
          setIsLoadingScript(false);
          setErrorMsg("Could not connect to verification service. (Check if ad-blocker blocked Cloudflare Turnstile).");
        };
        document.head.appendChild(script);
      }

      // Timeout fallback if script takes more than 7 seconds
      timeoutId = setTimeout(() => {
        if (!renderedRef.current && !isVerified) {
          setIsLoadingScript(false);
          setErrorMsg("Connection to Turnstile timed out.");
        }
      }, 7000);
    }

    return () => {
      clearTimeout(timeoutId);
      if (widgetIdRef.current && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
        renderedRef.current = false;
      }
    };
  }, [mounted, showModal, isVerified, siteKey]);

  // Retry or bypass if error happens
  const handleRetry = () => {
    setErrorMsg(null);
    setIsLoadingScript(true);
    renderedRef.current = false;
    if (widgetIdRef.current && window.turnstile?.remove) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch {
        // ignore
      }
      widgetIdRef.current = null;
    }
    if (window.turnstile && containerRef.current) {
      const isDark = document.documentElement.classList.contains("dark");
      const widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: isDark ? "dark" : "light",
        callback: () => {
          setIsVerified(true);
          setFadingOut(true);
          sessionStorage.setItem(STORAGE_KEY, "true");
          setTimeout(() => setShowModal(false), 650);
        },
      });
      widgetIdRef.current = widgetId;
      setIsLoadingScript(false);
    }
  };

  const handleBypass = () => {
    // If ad-blocker permanently blocks Turnstile, don't lock legitimate users out
    setIsVerified(true);
    setFadingOut(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {}
    setTimeout(() => setShowModal(false), 300);
  };

  // Do not render anything during SSR or if already verified
  if (!mounted || !showModal) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="security-modal-title"
      className={`fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md transition-all duration-300 ${
        fadingOut ? "opacity-0 scale-95 pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sky-500/25 bg-[#0d1929] p-6 sm:p-7 shadow-2xl shadow-sky-950/60 transition-all">
        {/* Header Badge */}
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 border border-sky-400/20 text-sky-400 shadow-inner shadow-sky-500/10">
            {isVerified ? (
              <CheckCircle2 className="h-7 w-7 text-emerald-400 animate-bounce" />
            ) : (
              <ShieldCheck className="h-7 w-7 text-sky-400" />
            )}
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-sky-500"></span>
            </span>
          </div>

          <h2
            id="security-modal-title"
            className="text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            {isVerified ? "Verification Successful" : "Quick Security Check"}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-xs leading-relaxed">
            {isVerified
              ? "Human verification confirmed. Unlocking tool..."
              : "Please complete the verification below to continue using ToolOut tools."}
          </p>
        </div>

        {/* Turnstile / Status Section */}
        <div className="mt-6 flex flex-col items-center justify-center min-h-[90px] rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          {isVerified ? (
            <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-400">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Verified human — Loading your workspace...</span>
            </div>
          ) : (
            <>
              {/* Turnstile Container */}
              <div
                ref={containerRef}
                className="flex items-center justify-center min-w-[300px] min-h-[65px]"
              />

              {isLoadingScript && !errorMsg && (
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-sky-400" />
                  <span>Connecting to Cloudflare Turnstile...</span>
                </div>
              )}

              {errorMsg && (
                <div className="mt-2 flex flex-col items-center text-center">
                  <div className="flex items-center gap-1.5 text-xs text-amber-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/30 transition-colors"
                    >
                      Retry Challenge
                    </button>
                    <button
                      type="button"
                      onClick={handleBypass}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 transition-colors"
                    >
                      Continue to Tool
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-sky-400" />
            <span>Cloudflare Turnstile</span>
          </div>
          <span className="text-slate-400">Only asked once per session</span>
        </div>
      </div>
    </div>
  );
}
