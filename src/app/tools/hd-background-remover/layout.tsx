import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/hd-background-remover",
    "Free HD Background Remover — Remove Image Background Online | ToolOut",
    "Remove image backgrounds instantly with AI, right in your browser. Free HD background remover for product photos, portraits, and social media. 100% private — no uploads, no sign-up, no watermark."
  ),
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
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Does my image get uploaded to an AI server?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Your image stays 100% on your device. On the first run, your browser downloads the ISNet ONNX model weights from Hugging Face CDN and caches them locally; all segmentation runs in your browser via WebGPU or WASM.",
      },
    },
    {
      "@type": "Question",
      name: "Which export format preserves transparent backgrounds?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Choose PNG for lossless transparency or WebP for smaller transparent files. JPG does not support transparency and automatically fills the background with your selected color.",
      },
    },
    {
      "@type": "Question",
      name: "Can I touch up missed edges after removing the background?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Click Edit or Select & Erase to paint with the Erase or Restore brush at adjustable sizes, complete with Slider and Side-by-Side comparison views.",
      },
    },
  ],
};

export default function HdBackgroundRemoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
