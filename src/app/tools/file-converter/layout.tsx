import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/file-converter", "Free Universal File Converter — JPG to PNG, Audio to WAV, WebP | ToolOut", "Convert supported audio to WAV, JPG to PNG, PNG to JPG, WebP, and audio files directly in your browser. 100% free with instant client-side conversion and browser-dependent format support."),
  keywords: [
    "file converter",
    "universal file converter",
    "jpg to png converter",
    "png to jpg",
    "audio to wav converter",
    "video to audio converter",
    "convert to webp",
    "cloudconvert free alternative",
    "toolout file converter"
  ]
};

export default function FileConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
