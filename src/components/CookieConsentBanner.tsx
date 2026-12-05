"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

export interface CookieConsentState {
  essential: true;
  analyticsAndAds: boolean;
  updatedAt: string;
}

export const COOKIE_CONSENT_STORAGE_KEY = "toolout-cookie-consent";

function persistConsent(analyticsAndAds: boolean): CookieConsentState {
  const state: CookieConsentState = {
    essential: true,
    analyticsAndAds,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-mode errors
  }
  try {
    const value = analyticsAndAds ? "accepted" : "essential";
    document.cookie = `toolout_consent=${value}; max-age=15552000; path=/; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
  window.dispatchEvent(new CustomEvent("toolout-cookie-consent", { detail: state }));
  return state;
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsAndAds, setAnalyticsAndAds] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!raw) {
        // Slight delay so initial paint settles smoothly
        timer = setTimeout(() => setVisible(true), 450);
      } else {
        const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
        if (typeof parsed.analyticsAndAds === "boolean") {
          setAnalyticsAndAds(parsed.analyticsAndAds);
        }
      }
    } catch {
      timer = setTimeout(() => setVisible(true), 450);
    }

    const onOpenSettings = () => {
      try {
        const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
          if (typeof parsed.analyticsAndAds === "boolean") {
            setAnalyticsAndAds(parsed.analyticsAndAds);
          }
        }
      } catch {
        // Ignore parse errors
      }
      setShowCustomize(true);
      setVisible(true);
    };

    window.addEventListener("toolout-open-cookie-settings", onOpenSettings);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("toolout-open-cookie-settings", onOpenSettings);
    };
  }, []);

  if (!visible) return null;

  const handleAcceptAll = () => {
    setAnalyticsAndAds(true);
    persistConsent(true);
    setVisible(false);
    setShowCustomize(false);
  };

  const handleEssentialOnly = () => {
    setAnalyticsAndAds(false);
    persistConsent(false);
    setVisible(false);
    setShowCustomize(false);
  };

  const handleSaveCustom = () => {
    persistConsent(analyticsAndAds);
    setVisible(false);
    setShowCustomize(false);
  };

  return (
    <aside
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-[430px] z-[90] animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div
        className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)] p-4 sm:p-5"
        style={{ boxShadow: "5px 5px 0 var(--shadow-hard)" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
            <Cookie size={12} aria-hidden="true" />
            <span>Privacy &amp; Cookies</span>
          </div>
          <button
            type="button"
            onClick={handleEssentialOnly}
            aria-label="Dismiss and use essential cookies only"
            className="rounded-lg p-1 text-[var(--text-3)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <h2
          className="mt-2.5 text-[22px] sm:text-[24px] leading-[1.12] tracking-[-0.015em] text-[var(--text)]"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Your privacy, <em className="italic text-[var(--accent)]">your choice.</em>
        </h2>

        <p className="mt-1.5 text-[12.5px] sm:text-[13px] leading-relaxed text-[var(--text-2)]">
          ToolOut processes files locally in your browser. We use essential cookies for sign-in and preferences, plus optional analytics &amp; advertising cookies to keep all 33 tools free.{" "}
          <Link
            href="/privacy"
            prefetch={false}
            className="underline decoration-[var(--accent)] underline-offset-2 font-medium text-[var(--text)] hover:text-[var(--accent)]"
          >
            Privacy Policy
          </Link>
        </p>

        {showCustomize && (
          <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <ShieldCheck size={13} className="text-[var(--success)] shrink-0" />
                  <span>Essential Cookies</span>
                </div>
                <p className="text-[11px] text-[var(--text-3)] mt-0.5">
                  Theme, saved toolbox, and secure authentication. Always active.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-2)]">
                Always on
              </span>
            </div>

            <div className="h-px bg-[var(--border-soft)]" />

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text)]">
                  Analytics &amp; Advertising
                </div>
                <p className="text-[11px] text-[var(--text-3)] mt-0.5">
                  Google Tag Manager &amp; AdSense to measure usage and fund free tools.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={analyticsAndAds}
                aria-label="Toggle analytics and advertising cookies"
                onClick={() => setAnalyticsAndAds((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-[var(--border)] transition-colors ${
                  analyticsAndAds ? "bg-[var(--accent)]" : "bg-[var(--surface)]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white border border-[var(--border)] transition-transform ${
                    analyticsAndAds ? "translate-x-5" : "translate-x-1"
                  }`}
                />
              </button>
            </label>
          </div>
        )}

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAcceptAll}
            className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:brightness-105 transition-all cursor-pointer"
            style={{ boxShadow: "2px 2px 0 var(--shadow-hard)" }}
          >
            <Check size={14} strokeWidth={2.5} />
            <span>Accept All</span>
          </button>

          {showCustomize ? (
            <button
              type="button"
              onClick={handleSaveCustom}
              className="flex-1 min-w-[115px] inline-flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
            >
              <span>Save Choices</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="inline-flex items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] px-3 py-2 text-xs font-semibold text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--border)] transition-colors cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => setShowCustomize(true)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-transparent px-2.5 py-2 text-xs font-medium text-[var(--text-3)] hover:text-[var(--text)] transition-colors cursor-pointer"
                aria-label="Customize cookie preferences"
              >
                <SlidersHorizontal size={13} />
                <span>Customize</span>
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
