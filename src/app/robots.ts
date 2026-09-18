import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "Googlebot-Image",
        allow: "/",
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "Bravebot",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "DuckDuckBot",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "Slurp",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "YandexBot",
        allow: "/",
        disallow: ["/api/", "/tools/terabox-downloader"],
      },
      {
        userAgent: "Applebot",
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "GPTBot",
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "PerplexityBot",
        allow: "/",
        disallow: ["/api/"],
      },
      {
        userAgent: "ClaudeBot",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: "https://toolout.online/sitemap.xml",
    host: "https://toolout.online",
  };
}

