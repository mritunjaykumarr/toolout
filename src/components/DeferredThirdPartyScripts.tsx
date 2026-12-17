"use client";

import { useEffect } from "react";
import { COOKIE_CONSENT_STORAGE_KEY, type CookieConsentState } from "./CookieConsentBanner";

const GTM_ID = "GTM-PQQ7VM3Z";

declare global {
  interface Window {
    __tooloutThirdPartyLoaded?: boolean;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function loadScriptOnce(id: string, src: string, crossOrigin?: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.async = true;
  s.src = src;
  if (crossOrigin) s.crossOrigin = crossOrigin;
  document.head.appendChild(s);
}

export default function DeferredThirdPartyScripts() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const hasConsent = () => {
      try {
        const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
        return parsed.analyticsAndAds === true;
      } catch {
        return false;
      }
    };

    const injectThirdParty = () => {
      if (!hasConsent()) return;
      if (!window.__tooloutThirdPartyLoaded) {
        window.__tooloutThirdPartyLoaded = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag() {
          // gtag.js only understands the arguments object, not an array.
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer?.push(arguments);
        };
        window.gtag("js", new Date());
        window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        loadScriptOnce("google-tag-manager-js", `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
      }
    };

    const onConsentChange = (e: Event) => {
      const detail = (e as CustomEvent<CookieConsentState>).detail;
      if (detail?.analyticsAndAds) {
        injectThirdParty();
      }
    };
    window.addEventListener("toolout-cookie-consent", onConsentChange);

    const onInteract = () => {
      cleanup();
      injectThirdParty();
    };

    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "touchstart", "scroll"];
    const cleanup = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      for (const evt of events) {
        window.removeEventListener(evt, onInteract);
      }
    };

    for (const evt of events) {
      window.addEventListener(evt, onInteract, { once: true, passive: true });
    }

    // Idle fallback after interactive readiness so un-scrolled sessions still activate analytics
    timer = setTimeout(() => {
      cleanup();
      injectThirdParty();
    }, 6500);

    return () => {
      cleanup();
      window.removeEventListener("toolout-cookie-consent", onConsentChange);
    };
  }, []);

  return null;
}
