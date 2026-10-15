import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools";
import { canonicalUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // The existing catalog is the publication allowlist. Tab shortcuts share one URL.
  const paths = new Set(["/", "/tools", "/sitemap", "/about", "/contact", "/privacy", "/terms",
    ...TOOLS.map(tool => tool.path.split("?")[0])]);
  return [...paths].map(path => ({ url: canonicalUrl(path) }));
}
