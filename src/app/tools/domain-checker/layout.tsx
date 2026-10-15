import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/domain-checker", "Free Domain WHOIS & DNS Lookup Tool — IANA RDAP Protocol | ToolOut", "Check domain registrar ownership, authoritative IANA RDAP protocol records, nameservers, DNS propagation, and SSL certificate expiration status in real time."),
  keywords: [
    "whois lookup",
    "domain checker online",
    "iana rdap query",
    "dns lookup free",
    "domain registrar check",
    "nameserver checker",
    "domain expiry date lookup",
    "toolout domain checker"
  ]
};

export default function DomainCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
