import { pageMetadata } from "@/lib/seo";
import ToolHelp from "@/components/ToolHelp";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/image-resizer", "Free Image Compressor & Resizer Online | ToolOut", "Compress and resize images online for free with adjustable quality. Custom dimensions, social media presets, quality sliders, and instant WebP/JPG/PNG downloads. 100% private in-browser."),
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
    "toolout image compressor"
  ]
};

export default function ImageResizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}<ToolHelp tool="image-resizer" /></>;
}
