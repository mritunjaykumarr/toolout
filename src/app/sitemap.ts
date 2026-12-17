import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/tools";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { canonicalUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // The existing catalog and blog articles form the publication allowlist.
  const paths = new Set([
    "/",
    "/tools",
    "/blog",
    "/sitemap",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    ...TOOLS.map((tool) => tool.path.split("?")[0]),
    ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
  ]);
  // Only articles have a recorded date. Never guess one for other pages.
  const modified = new Map(
    BLOG_POSTS.map((post) => [`/blog/${post.slug}`, post.updatedAt ?? post.publishedAt]),
  );
  return [...paths].map((path) => ({ url: canonicalUrl(path), lastModified: modified.get(path) }));
}
