import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/password-generator", "Free Ultra-Secure Password Generator — Strong Random Passwords | ToolOut", "Generate cryptographically secure passwords and memorable passphrases with custom length, symbols, and entropy strength meters. 100% client-side Web Crypto API with zero logging."),
  keywords: [
    "password generator",
    "strong password generator",
    "random password generator",
    "secure password maker",
    "passphrase generator",
    "diceware passphrase",
    "generate random password",
    "password entropy calculator",
    "safe password maker",
    "toolout password generator"
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/password-generator#software",
      "name": "ToolOut Ultra-Secure Password Generator",
      "applicationCategory": "SecurityApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Generate cryptographically secure random passwords and Diceware passphrases with zero server network transmission."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Password Generator", "item": "https://www.toolout.online/tools/password-generator" }
      ]
    }
  ]
};

export default function PasswordGeneratorLayout({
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
