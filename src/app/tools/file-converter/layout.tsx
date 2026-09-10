import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Universal File Converter — JPG to PNG, MP4 to MP3, WebP | ToolOut",
  description: "Convert video to MP3, JPG to PNG, PNG to JPG, WebP, and audio files directly in your browser. 100% free with instant client-side conversion and zero file limits.",
  keywords: [
    "file converter",
    "universal file converter",
    "jpg to png converter",
    "png to jpg",
    "mp4 to mp3 converter",
    "video to audio converter",
    "convert to webp",
    "cloudconvert free alternative",
    "toolout file converter"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/file-converter",
  },
  openGraph: {
    title: "Free Universal File Converter — JPG to PNG, MP4 to MP3, WebP | ToolOut",
    description: "Convert video, audio, and images online with instant local processing.",
    url: "https://toolout.online/tools/file-converter",
    siteName: "ToolOut",
    type: "website",
  }
};

export default function FileConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
