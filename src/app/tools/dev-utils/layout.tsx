import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/dev-utils", "Free Developer Utilities — UUID v4, SHA-256 Hasher & Base64 | ToolOut", "Generate RFC 4122 compliant UUID v4 identifiers in batches, encode and decode Base64 strings, and compute cryptographic SHA-256 hashes using browser Web Crypto API."),
  keywords: [
    "uuid generator online",
    "uuid v4 batch generator",
    "sha256 hash generator",
    "base64 encoder decoder",
    "developer utilities online free",
    "crypto tools in browser",
    "toolout dev utils"
  ]
};

export default function DevUtilsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
