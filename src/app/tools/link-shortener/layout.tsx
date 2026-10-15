import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { LINK_FAQS } from "./faq";

export const metadata: Metadata = {
  ...pageMetadata("/tools/link-shortener", "Free URL Shortener — Create Custom Short Links with QR Codes | ToolOut", "Free URL shortener with custom aliases and QR codes. Turn long links into short toolout.online/s/ links, pick your own branded alias, and download a QR code for each one. Sign in free — no credit card."),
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
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/link-shortener#software",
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
      "@id": "https://www.toolout.online/tools/link-shortener#faq",
      mainEntity: LINK_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.toolout.online" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://www.toolout.online/#tool-directory" },
        {
          "@type": "ListItem",
          position: 3,
          name: "URL Shortener",
          item: "https://www.toolout.online/tools/link-shortener",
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
