"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { COOKIE_CONSENT_STORAGE_KEY } from "@/lib/consent";
import { Check, Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";

export interface CookieConsentState {
  essential: true;
  analyticsAndAds: boolean;
  updatedAt: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** True only when the visitor has actively accepted analytics and advertising cookies. */
export function hasAdConsent(): boolean {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<CookieConsentState>).analyticsAndAds === true : false;
  } catch {
    return false;
  }
}

function persistConsent(analyticsAndAds: boolean): CookieConsentState {
  const wasAllowed = hasAdConsent();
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
  const value = analyticsAndAds ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
    analytics_storage: value,
  });
  // Third-party scripts cannot be unloaded, so withdrawing consent needs a fresh page.
  if (wasAllowed && !analyticsAndAds) window.location.reload();
  return state;
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsAndAds, setAnalyticsAndAds] = useState(false);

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
      className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-auto sm:right-5 sm:w-[440px] z-[90] animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div
        className="relative overflow-hidden rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md text-[var(--text)] p-5 sm:p-6"
        style={{ boxShadow: "0 18px 42px -12px rgba(0, 0, 0, 0.42), 4px 4px 0 var(--shadow-hard)" }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
            <Cookie size={12} aria-hidden="true" />
            <span>Privacy &amp; Cookies</span>
          </div>
          <button
            type="button"
            onClick={handleEssentialOnly}
            aria-label="Dismiss and use essential cookies only"
            className="rounded-lg p-1.5 text-[var(--text-3)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <h2
          className="mt-3 text-[24px] sm:text-[26px] leading-[1.1] tracking-[-0.015em] text-[var(--text)]"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Your privacy, <em className="italic text-[var(--accent)]">your choice.</em>
        </h2>

        <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-2)]">
          ToolOut processes files locally in your browser. We use essential cookies for sign-in and preferences, plus optional analytics &amp; advertising cookies to keep all 33 tools free.
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-3 text-[12px]">
          <Link
            href="/privacy"
            prefetch={false}
            className="underline decoration-[var(--accent)] underline-offset-4 font-medium text-[var(--text)] hover:text-[var(--accent)] transition-colors"
          >
            Privacy Policy
          </Link>
          {!showCustomize && (
            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--text-3)] hover:text-[var(--text)] transition-colors cursor-pointer"
              aria-label="Customize cookie preferences"
            >
              <SlidersHorizontal size={12} />
              <span>Customize</span>
            </button>
          )}
        </div>

        {showCustomize && (
          <div className="mt-3.5 space-y-2.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                  <ShieldCheck size={13} className="text-[var(--success)] shrink-0" />
                  <span>Essential Cookies</span>
                </div>
                <p className="text-[11px] text-[var(--text-3)] mt-0.5">
                  Theme, saved toolbox, and secure sign-in. Always active.
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-2)]">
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
                  Google Tag Manager &amp; AdSense to fund free tools.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={analyticsAndAds}
                aria-label="Toggle analytics and advertising cookies"
                onClick={() => setAnalyticsAndAds((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-[var(--border)] transition-colors cursor-pointer ${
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

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleAcceptAll}
            className="h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--accent)] px-4 text-[13px] font-semibold text-white whitespace-nowrap hover:brightness-105 active:translate-y-px transition-all cursor-pointer"
            style={{ boxShadow: "2px 2px 0 var(--shadow-hard)" }}
          >
            <Check size={14} strokeWidth={2.5} className="shrink-0" />
            <span>Accept All</span>
          </button>

          {showCustomize ? (
            <button
              type="button"
              onClick={handleSaveCustom}
              className="h-10 inline-flex items-center justify-center rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)] px-4 text-[13px] font-semibold text-[var(--text)] whitespace-nowrap hover:bg-[var(--surface)] transition-colors cursor-pointer"
            >
              <span>Save Choices</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleEssentialOnly}
              className="h-10 inline-flex items-center justify-center rounded-xl border-[1.5px] border-[var(--border-soft)] bg-[var(--surface-2)] px-4 text-[13px] font-semibold text-[var(--text-2)] whitespace-nowrap hover:text-[var(--text)] hover:border-[var(--border)] transition-colors cursor-pointer"
            >
              <span>Essential Only</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
