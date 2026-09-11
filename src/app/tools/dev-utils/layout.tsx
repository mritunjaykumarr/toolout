import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Developer Utilities — UUID v4, SHA-256 Hasher & Base64 | ToolOut",
  description: "Generate RFC 4122 compliant UUID v4 identifiers in batches, encode and decode Base64 strings, and compute cryptographic SHA-256 hashes using browser Web Crypto API.",
  keywords: [
    "uuid generator online",
    "uuid v4 batch generator",
    "sha256 hash generator",
    "base64 encoder decoder",
    "developer utilities online free",
    "crypto tools in browser",
    "toolout dev utils"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/dev-utils",
  },
  openGraph: {
    title: "Free Developer Utilities — UUID v4, SHA-256 Hasher & Base64 | ToolOut",
    description: "Generate RFC UUIDs, compute SHA-256 hashes, and encode Base64 strings instantly in browser.",
    url: "https://toolout.online/tools/dev-utils",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Developer Utilities | ToolOut",
    description: "Batch UUID v4 generator, Base64 encoder/decoder, and SHA-256 hasher.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function DevUtilsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
