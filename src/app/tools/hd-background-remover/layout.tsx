import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/hd-background-remover", "Free HD Background Remover — Remove Image Background Online | ToolOut", "Remove image backgrounds instantly with AI, right in your browser. Free HD background remover for product photos, portraits, and social media. 100% private — no uploads, no sign-up, no watermark."),
  keywords: [
    "hd background remover",
    "background remover",
    "remove background from image",
    "ai background removal",
    "remove background online",
    "free background remover",
    "online background remover",
    "transparent background maker",
    "professional background remover",
    "image background removal",
    "ai photo background remover",
    "remove bg",
    "background eraser",
    "cut out image background",
    "toolout background remover",
  ]
};

export default function HdBackgroundRemoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
