"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT } from "@/lib/site-config";
import { TOOLS } from "@/lib/tools";
import { hasAdConsent } from "./CookieConsentBanner";

// Only real content pages may load ad code. Sign-in, account, invoice workspace, legal and
// error pages must not: Google disallows ads on screens without publisher content.
const AD_PATHS = new Set(["/", ...TOOLS.map((tool) => tool.path.split("?")[0])]);

const CONSENT_EVENT = "toolout-cookie-consent";

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

/**
 * AdSense loader. Renders only after the visitor accepts advertising cookies, so it is never in
 * the server HTML. Site ownership is proven by the google-adsense-account meta tag and ads.txt.
 */
export function AdSenseTag() {
  const allowed = useSyncExternalStore(subscribe, hasAdConsent, () => false);
  if (!allowed) return null;
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossOrigin="anonymous"
    />
  );
}

/** Used in the root layout. Blog articles render <AdSenseTag /> themselves. */
export default function AdSenseScript() {
  const pathname = usePathname();
  return AD_PATHS.has(pathname) ? <AdSenseTag /> : null;
}
