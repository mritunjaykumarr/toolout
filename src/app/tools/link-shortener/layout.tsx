import type { Metadata } from "next";
import { LINK_FAQS } from "./faq";

export const metadata: Metadata = {
  title: "Free URL Shortener — Create Custom Short Links with QR Codes | ToolOut",
  description:
    "Free URL shortener with custom aliases and QR codes. Turn long links into short toolout.online/s/ links, pick your own branded alias, and download a QR code for each one. Sign in free — no credit card.",
  keywords: [
    "url shortener",
    "free url shortener",
    "link shortener",
    "custom url shortener",
    "custom short link",
    "branded short links",
    "short link generator",
    "shorten url",
    "make a short link",
    "custom alias url",
    "vanity url maker",
    "qr code short link",
    "link to qr code",
    "free link shortener no sign up alternative",
    "bitly alternative",
    "tinyurl alternative",
    "toolout url shortener",
  ],
  alternates: {
    canonical: "https://toolout.online/tools/link-shortener",
  },
  openGraph: {
    title: "Free URL Shortener — Custom Short Links with QR Codes | ToolOut",
    description:
      "Turn long URLs into short, branded toolout.online/s/ links with a custom alias and a downloadable QR code for every link. Free with a ToolOut account.",
    url: "https://toolout.online/tools/link-shortener",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free URL Shortener with Custom Links & QR Codes | ToolOut",
    description:
      "Shorten long URLs into branded short links with custom aliases and QR codes. A free Bitly / TinyURL alternative.",
    images: ["https://toolout.online/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/link-shortener#software",
      name: "ToolOut URL Shortener",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All modern browsers",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
      featureList: [
        "Shorten any http(s) URL",
        "Custom branded aliases",
        "Downloadable QR code for every link",
        "Manage and delete your links",
        "No link expiry",
      ],
      description:
        "Free URL shortener: turn long links into short toolout.online/s/ links, choose a custom alias, and download a QR code for each link.",
    },
    {
      "@type": "FAQPage",
      "@id": "https://toolout.online/tools/link-shortener#faq",
      mainEntity: LINK_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://toolout.online" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://toolout.online/#tool-directory" },
        {
          "@type": "ListItem",
          position: 3,
          name: "URL Shortener",
          item: "https://toolout.online/tools/link-shortener",
        },
      ],
    },
  ],
};

export default function LinkShortenerLayout({ children }: { children: React.ReactNode }) {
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
