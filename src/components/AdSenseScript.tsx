"use client";

import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT } from "@/lib/site-config";
import { TOOLS } from "@/lib/tools";

// Only real content pages may load ad code. Sign-in, account, invoice workspace, legal and
// error pages must not: Google disallows ads on screens without publisher content.
const AD_PATHS = new Set(["/", ...TOOLS.map((tool) => tool.path.split("?")[0])]);

/** Server-rendered AdSense tag. React hoists it to <head> and de-duplicates it by src. */
export function AdSenseTag() {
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
