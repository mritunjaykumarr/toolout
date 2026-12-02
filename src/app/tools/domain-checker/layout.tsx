import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free Domain WHOIS & DNS Checker (IANA RDAP) | ToolOut";
const description =
  "Look up registrar ownership, IANA RDAP registration & expiry lifecycle dates, EPP transfer locks, DNSSEC status, nameservers, and A/AAAA/MX/TXT records.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/domain-checker", title, description),
  keywords: [
    "whois lookup",
    "domain checker online",
    "iana rdap query",
    "dns lookup free",
    "domain registrar check",
    "nameserver checker",
    "domain expiry date lookup",
    "toolout domain checker",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/domain-checker",
  name: "ToolOut Domain WHOIS & DNS Checker",
  breadcrumbName: "Domain WHOIS & DNS Checker",
  description,
  applicationCategory: "DeveloperApplication",
  featureList: [
    "Official IANA RDAP RFC 7483 registrar ownership and expiry lookup",
    "EPP status flag inspection and DNSSEC delegation check",
    "Live authoritative A, AAAA, MX, TXT, and Nameserver DNS queries",
  ],
  faqs: [
    {
      question: "How does IANA RDAP differ from traditional WHOIS lookups?",
      answer:
        "RDAP (Registration Data Access Protocol, RFC 7483) is the standardized HTTPS JSON successor to plain-text port-43 WHOIS, returning consistent structured fields for registrar, status codes, events, and nameservers.",
    },
    {
      question: "Why are registrant names or emails hidden on some domains?",
      answer:
        "Following GDPR and ICANN Registration Data Policy rules, registrars redact personal owner contact details by default while still publishing authoritative registrar, dates, EPP flags, and nameservers.",
    },
    {
      question: "Are WHOIS and DNS queries executed in my browser or on a server?",
      answer:
        "Because browsers cannot directly inspect port-53 DNS records or bypass cross-origin registry restrictions for every TLD RDAP host, queries run securely via ToolOut’s server lookup endpoint against official IANA RDAP and DNS resolvers.",
    },
    {
      question: "What does clientTransferProhibited mean in the EPP status chips?",
      answer:
        "It is a standard registry transfer lock enabled by your registrar to prevent unauthorized domain transfers until you explicitly unlock the domain.",
    },
  ],
});

export default function DomainCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdScript data={jsonLd} />
      {children}
    </>
  );
}
