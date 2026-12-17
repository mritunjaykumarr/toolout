import { MetadataRoute } from "next";

// Sign-in and workspace pages are deliberately not listed: they send noindex, and Google can
// only see noindex on pages it may crawl. Blocking them causes "Indexed, though blocked".
const PRIVATE_DISALLOW = ["/api/", "/auth/confirm"];

const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      ...AI_CRAWLERS.map((bot) => ({
        userAgent: bot,
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      })),
    ],
    sitemap: "https://www.toolout.online/sitemap.xml",
  };
}

