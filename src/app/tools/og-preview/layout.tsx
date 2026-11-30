import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/og-preview",
    "Free OpenGraph Social Card Previewer & Meta Tag Studio | ToolOut",
    "Live visualizer and meta tag generator for Twitter / X summary cards, Discord embeds, and Facebook previews. Generate standard HTML meta tags in seconds."
  ),
  keywords: [
    "opengraph previewer",
    "social card generator",
    "twitter card preview",
    "meta tag generator",
    "discord embed preview",
    "og image debugger",
    "toolout opengraph preview",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/og-preview#software",
      name: "ToolOut OpenGraph Social Card Studio",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "All modern browsers",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
      description:
        "Live visualizer and HTML meta tag generator for Open Graph cards, Twitter / X summary cards, LinkedIn, Facebook, and Discord embeds.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.toolout.online" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://www.toolout.online/#tool-directory" },
        {
          "@type": "ListItem",
          position: 3,
          name: "Social Preview",
          item: "https://www.toolout.online/tools/og-preview",
        },
      ],
    },
  ],
};

export default function OgPreviewLayout({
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
