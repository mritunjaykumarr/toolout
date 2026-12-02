import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free Image Compressor & Resizer Online | ToolOut";
const description =
  "Resize image dimensions and compress JPG, PNG & WebP files locally in your browser with quality control, presets, and instant zero-upload download.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/image-resizer", title, description),
  keywords: [
    "image compressor",
    "free image compressor",
    "compress image online",
    "image resizer",
    "resize image online",
    "reduce image size in kb",
    "compress jpeg online",
    "compress png online",
    "convert to webp online",
    "tinypng free alternative",
    "best image compressor",
    "toolout image compressor",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/image-resizer",
  name: "ToolOut Image Compressor & Resizer",
  breadcrumbName: "Image Compressor & Resizer",
  description,
  applicationCategory: "MultimediaApplication",
  featureList: [
    "Pixel resizing with aspect-ratio lock and social media presets",
    "Quality slider for JPEG and WebP compression plus lossless PNG",
    "Local browser Canvas processing with instant download",
  ],
  faqs: [
    {
      question: "How does quality affect WebP, JPG, and PNG file sizes?",
      answer:
        "WebP and JPEG support lossy quality adjustment from 10% to 100%, letting you trade subtle detail for much smaller file sizes. PNG is lossless and preserves transparency, so it ignores the quality slider.",
    },
    {
      question: "Are my images uploaded to a server when resizing?",
      answer:
        "No. All decoding, Canvas resizing, and re-encoding happen strictly inside your browser with zero server uploads.",
    },
    {
      question: "What happens if I convert a transparent PNG or SVG to JPG?",
      answer:
        "JPEG does not support alpha transparency, so transparent pixels are automatically filled with solid white during encoding. Choose WebP or PNG to retain transparency.",
    },
  ],
});

export default function ImageResizerLayout({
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
