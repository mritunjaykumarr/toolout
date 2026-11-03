import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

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
      <section className="safe-container py-12 text-zinc-300" aria-label="Developer Utilities Guide and Documentation">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Understanding Essential Developer Utilities</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Modern application development frequently requires quick transformations between data formats, unique identifier allocation, and cryptographic verification. ToolOut&apos;s Developer Utilities suite runs 100% locally in your client environment, ensuring sensitive API payloads, tokens, and credentials remain private.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">RFC 4122 UUID v4</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Universally Unique Identifiers (UUIDs) provide 128-bit values structured as 32 hexadecimal digits separated by four hyphens. Version 4 relies on cryptographic random number generation to provide virtually collision-free primary keys across distributed microservices.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">Base64 Encode &amp; Decode</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Base64 translates raw binary bytes into a standardized set of 64 printable ASCII characters (A-Z, a-z, 0-9, +, /). It enables safe transmission of media, certificates, and authentication tokens across HTTP and email protocols without byte degradation.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#141416] p-5">
              <h3 className="font-semibold text-white text-base">SHA-256 Cryptographic Hash</h3>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Secure Hash Algorithm 256 produces a fixed 64-character hexadecimal digest representing the cryptographic fingerprint of any input string. It is widely used to verify file integrity, generate checksums, and validate deterministic data models.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800/80 bg-[#111113] p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">Best Practices for Engineers &amp; DevOps</h3>
            <ul className="list-disc pl-5 space-y-2 text-xs leading-5 text-zinc-400">
              <li><strong>Do not use Base64 for data confidentiality:</strong> Base64 is an encoding format, not an encryption cipher. Any encoded string can be converted back to plaintext instantly without a secret key.</li>
              <li><strong>Use crypto-strong UUIDs for distributed records:</strong> UUID v4 eliminates the need for database auto-increment coordination across multi-region clusters, avoiding ID guessing vulnerabilities in REST APIs.</li>
              <li><strong>Verify payload integrity with SHA-256:</strong> Compare computed SHA-256 checksums against vendor-published hashes to verify that libraries and binaries were not corrupted during download.</li>
            </ul>
          </div>

          <div className="border-t border-zinc-800 pt-8">
            <h2 className="text-xl font-semibold text-white">Frequently Asked Questions</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Is my data sent to an external server when computing SHA-256 hashes?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  No. SHA-256 hashes are computed entirely inside your browser using the native Web Crypto API (<code className="text-zinc-300">crypto.subtle.digest</code>). No strings, keys, or hashes leave your device.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">What standard does the UUID generator follow?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  The generator produces standard RFC 4122 Version 4 Universally Unique Identifiers using cryptographically secure pseudorandom numbers (CSPRNG) via <code className="text-zinc-300">window.crypto.getRandomValues</code>.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">Can Base64 encoding be used for file attachments or binary data?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  Yes. Base64 represents arbitrary binary data using 64 ASCII characters, making it ideal for embedding data in JSON payloads, data URLs, and email headers without encoding corruption.
                </p>
              </div>
              <div className="rounded-lg border border-zinc-800/80 bg-[#111113] p-4">
                <h4 className="text-sm font-medium text-white">What is the collision probability of a UUID v4?</h4>
                <p className="mt-1 text-xs leading-5 text-zinc-400">
                  UUID v4 provides 122 bits of random entropy. To have a 50% chance of generating a single duplicate, you would need to generate approximately 2.71 quintillion UUIDs.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
            <span>Explore related developer workspaces:</span>
            <div className="flex gap-4">
              <Link href="/tools/json-formatter" className="underline hover:text-white">JSON Formatter</Link>
              <Link href="/tools/diff-checker" className="underline hover:text-white">Diff Checker</Link>
              <Link href="/tools/json-to-ts" className="underline hover:text-white">JSON to TS</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
