import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/og-preview", "Free OpenGraph Social Card Previewer & Meta Tag Studio | ToolOut", "Live visualizer and meta tag generator for Twitter / X summary cards, Discord embeds, and Facebook previews. Generate standard HTML meta tags in seconds."),
  keywords: [
    "opengraph previewer",
    "social card generator",
    "twitter card preview",
    "meta tag generator",
    "discord embed preview",
    "og image debugger",
    "toolout opengraph preview"
  ]
};

export default function OgPreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
