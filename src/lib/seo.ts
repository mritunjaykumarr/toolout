import type { Metadata } from "next";

// Verified production redirect destination; never derive from request headers.
export const SITE_ORIGIN = "https://www.toolout.online";
export function canonicalUrl(path = "/") {
  const pathname = path.split(/[?#]/)[0].replace(/\/+$/, "");
  if ((!pathname.startsWith("/") && pathname !== "") || pathname.startsWith("//")) throw new Error("Expected a local site path");
  return `${SITE_ORIGIN}${pathname}`;
}

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = canonicalUrl(path);
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "ToolOut", type: "website",
      images: [{ url: `${SITE_ORIGIN}/og-image.png`, width: 1200, height: 630, alt: "ToolOut online tools" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_ORIGIN}/og-image.png`] },
  };
}
