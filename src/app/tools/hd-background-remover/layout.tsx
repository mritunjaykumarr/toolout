import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free HD Background Remover — Remove Image Background Online | ToolOut",
  description:
    "Remove image backgrounds instantly with AI, right in your browser. Free HD background remover for product photos, portraits, and social media. 100% private — no uploads, no sign-up, no watermark.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/hd-background-remover",
  },
  openGraph: {
    title: "Free HD Background Remover — Remove Image Background Online | ToolOut",
    description:
      "AI-powered background removal that runs entirely in your browser. Free, private, and no watermark.",
    url: "https://toolout.online/tools/hd-background-remover",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free HD Background Remover Online | ToolOut",
    description:
      "Remove image backgrounds with AI in your browser — free, private, no watermark.",
  },
};

export default function HdBackgroundRemoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
