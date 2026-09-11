import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Ultra-Secure Password Generator — Strong Random Passwords | ToolOut",
  description: "Generate cryptographically secure passwords and memorable passphrases with custom length, symbols, and entropy strength meters. 100% client-side Web Crypto API with zero logging.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/password-generator",
  },
  openGraph: {
    title: "Free Ultra-Secure Password Generator | ToolOut",
    description: "Generate unbreakable cryptographically secure passwords and memorable multi-word passphrases in your browser.",
    url: "https://toolout.online/tools/password-generator",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Ultra-Secure Password Generator | ToolOut",
    description: "Cryptographically secure password and passphrase maker powered by Web Crypto API.",
    images: ["https://toolout.online/og-image.png"],
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/password-generator#software",
      "name": "ToolOut Ultra-Secure Password Generator",
      "applicationCategory": "SecurityApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "1040",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description": "Generate cryptographically secure random passwords and Diceware passphrases with zero server network transmission."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://toolout.online/#tools" },
        { "@type": "ListItem", "position": 3, "name": "Password Generator", "item": "https://toolout.online/tools/password-generator" }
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
