import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Image Compressor & Resizer Online — 70%+ Size Reduction | ToolOut",
  description: "Compress and resize images online for free with up to 80% reduction. Custom dimensions, social media presets, quality sliders, and instant WebP/JPG/PNG downloads. 100% private in-browser.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/image-resizer",
  },
  openGraph: {
    title: "Free Image Compressor & Resizer Online — 70%+ Size Reduction | ToolOut",
    description: "Compress images online for free without losing visible quality. Zero server uploads.",
    url: "https://toolout.online/tools/image-resizer",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Image Compressor & Resizer Online | ToolOut",
    description: "Compress and resize images with instant 70%+ size reduction.",
  }
};

export default function ImageResizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
