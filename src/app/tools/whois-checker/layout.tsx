import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/domain-checker",
    "Free Domain WHOIS & DNS Lookup Tool — IANA RDAP Protocol | ToolOut",
    "Check domain registrar ownership, authoritative IANA RDAP lifecycle dates, EPP flags, DNSSEC status, nameservers, and live DNS records in real time."
  ),
  robots: { index: false, follow: true },
  keywords: [
    "whois lookup",
    "whois checker",
    "domain checker online",
    "iana rdap query",
    "dns lookup free",
    "domain registrar check",
    "nameserver checker",
  ],
};

export default function WhoisCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
