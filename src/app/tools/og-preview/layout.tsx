import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free OpenGraph Social Card Previewer & Meta Tag Studio | ToolOut",
  description: "Live visualizer and meta tag generator for Twitter / X summary cards, Discord embeds, and Facebook previews. Generate standard HTML meta tags in seconds.",
  keywords: [
    "opengraph previewer",
    "social card generator",
    "twitter card preview",
    "meta tag generator",
    "discord embed preview",
    "og image debugger",
    "toolout opengraph preview"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/og-preview",
  },
  openGraph: {
    title: "Free OpenGraph Social Card Previewer & Meta Tag Studio | ToolOut",
    description: "Preview how your site appears on Twitter/X, Discord, and Facebook. Copy instant HTML meta tags.",
    url: "https://toolout.online/tools/og-preview",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free OpenGraph Social Card Previewer | ToolOut",
    description: "Generate and test OpenGraph meta tags for Google SERPs and social networks.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function OgPreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
