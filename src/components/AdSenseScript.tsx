"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT, ADSENSE_ENABLED, isAdSupportedPath } from "@/lib/site-config";

const SCRIPT_ID = "google-adsense";

export default function AdSenseScript() {
  const pathname = usePathname();
  if (!ADSENSE_ENABLED || !isAdSupportedPath(pathname)) return null;
  return <Script id={SCRIPT_ID} async crossOrigin="anonymous" strategy="afterInteractive"
    src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} />;
}
