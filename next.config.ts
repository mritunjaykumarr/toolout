import type { NextConfig } from "next";

const securityHeaders = [
  // Enforce HTTPS with 2-year HSTS including subdomains and preloading
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Prevent MIME-type sniffing
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // Prevent clickjacking by disallowing framing across external origins
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  // Referrer policy for privacy and analytics integrity
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // Restrict unneeded browser sensors/features
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  // Allow Google Auth popups to communicate back to opener window without COOP blocks
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
  },
  // DNS Prefetch control
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
];

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Global security headers on all routes
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Revalidate unhashed assets so replacements reach returning visitors
        source: "/(fonts|images|banners)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        // Unhashed PDF.js worker must be revalidated after upgrades
        source: "/pdf.worker.min.mjs",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, must-revalidate",
          },
        ],
      },
      {
        // App metadata, robots, manifests, sitemaps, and ads.txt
        source: "/(favicon.ico|icon.svg|manifest.webmanifest|robots.txt|sitemap.xml|ads.txt)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
