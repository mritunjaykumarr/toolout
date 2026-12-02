import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free HD Background Remover Online (No Upload) | ToolOut";
const description =
  "Remove image backgrounds in HD directly inside your browser via WebGPU/WASM AI. Free transparent PNG & WebP cutout tool — no sign-up, no watermark.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/hd-background-remover", title, description),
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

const jsonLd = buildToolJsonLd({
  path: "/tools/hd-background-remover",
  name: "ToolOut Free HD Background Remover",
  breadcrumbName: "HD Background Remover",
  description,
  applicationCategory: "MultimediaApplication",
  featureList: [
    "On-device ISNet ONNX AI segmentation via WebGPU or WASM",
    "Manual Erase and Restore touch-up brush with edge refinement",
    "Lossless transparent PNG, compact WebP, or custom solid JPG export",
    "Zero server image uploads and zero export watermarks",
  ],
  faqs: [
    {
      question: "Does my image get uploaded to an AI server?",
      answer:
        "No. Your image stays 100% on your device. On the first run, your browser downloads the ISNet ONNX model weights from Hugging Face CDN and caches them locally; all segmentation runs in your browser via WebGPU or WASM.",
    },
    {
      question: "Which export format preserves transparent backgrounds?",
      answer:
        "Choose PNG for lossless transparency or WebP for smaller transparent files. JPG does not support transparency and automatically fills the background with your selected color.",
    },
    {
      question: "Can I touch up missed edges after removing the background?",
      answer:
        "Yes. Click Edit or Select & Erase to paint with the Erase or Restore brush at adjustable sizes, complete with Slider and Side-by-Side comparison views.",
    },
  ],
});

export default function HdBackgroundRemoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLdScript data={jsonLd} />
      {children}
    </>
  );
}
