import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/dev-utils",
    "Free Developer Utilities — UUID v4, SHA-256 Hasher & Base64 | ToolOut",
    "Generate RFC 4122 compliant UUID v4 identifiers in batches, encode and decode Base64 strings, and compute cryptographic SHA-256 hashes using browser Web Crypto API."
  ),
  keywords: [
    "uuid generator online",
    "uuid v4 batch generator",
    "sha256 hash generator",
    "base64 encoder decoder",
    "developer utilities online free",
    "crypto tools in browser",
    "toolout dev utils",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/dev-utils#software",
      "name": "ToolOut Developer Micro-Utilities Suite",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description":
        "In-browser developer toolkit featuring RFC 4122 UUID v4 generation, Base64 conversion, and Web Crypto SHA-256 hashing.",
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Developer Utilities", "item": "https://www.toolout.online/tools/dev-utils" },
      ],
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is my data sent to an external server when computing SHA-256 hashes?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. SHA-256 hashes are computed entirely inside your browser using the native Web Crypto API (crypto.subtle.digest). No strings, keys, or hashes leave your device.",
          },
        },
        {
          "@type": "Question",
          "name": "What standard does the UUID generator follow?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The generator produces standard RFC 4122 Version 4 Universally Unique Identifiers using cryptographically secure pseudorandom numbers (CSPRNG) via window.crypto.getRandomValues.",
          },
        },
        {
          "@type": "Question",
          "name": "Can Base64 encoding be used for file attachments or binary data?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Base64 represents arbitrary binary data using 64 ASCII characters, making it ideal for embedding data in JSON payloads, data URLs, and email headers without encoding corruption.",
          },
        },
        {
          "@type": "Question",
          "name": "What is the collision probability of a UUID v4?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "UUID v4 provides 122 bits of random entropy. To have a 50% chance of generating a single duplicate, you would need to generate approximately 2.71 quintillion UUIDs.",
          },
        },
      ],
    },
  ],
};

export default function DevUtilsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
