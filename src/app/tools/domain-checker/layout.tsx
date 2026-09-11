import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Domain WHOIS & DNS Lookup Tool — IANA RDAP Protocol | ToolOut",
  description: "Check domain registrar ownership, authoritative IANA RDAP protocol records, nameservers, DNS propagation, and SSL certificate expiration status in real time.",
  keywords: [
    "whois lookup",
    "domain checker online",
    "iana rdap query",
    "dns lookup free",
    "domain registrar check",
    "nameserver checker",
    "domain expiry date lookup",
    "toolout domain checker"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/domain-checker",
  },
  openGraph: {
    title: "Free Domain WHOIS & DNS Lookup Tool — IANA RDAP Protocol | ToolOut",
    description: "Authoritative domain registrar lookup, DNS nameservers, and expiration status query engine.",
    url: "https://toolout.online/tools/domain-checker",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Domain WHOIS & DNS Lookup Tool | ToolOut",
    description: "Query real-time RDAP registrar ownership, nameservers, and DNS records.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function DomainCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
