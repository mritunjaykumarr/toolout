import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // 301 Permanent Redirect from WWW to Non-WWW (Consolidate Domain Authority)
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.toolout.online",
          },
        ],
        destination: "https://toolout.online/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Enforce HTTPS via HSTS (Strict-Transport-Security)
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // Prevent MIME-type sniffing
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          // Control Referrer Information
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
