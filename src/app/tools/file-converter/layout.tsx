import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Free File Converter — JPG, PNG, WebP & WAV | ToolOut";
const description =
  "Convert JPG, PNG & WebP images, extract 16-bit PCM WAV audio from media files, and transform CSV/JSON locally in your browser with zero uploads.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/file-converter", title, description),
  keywords: [
    "file converter",
    "universal file converter",
    "jpg to png converter",
    "png to jpg",
    "audio to wav converter",
    "video to audio converter",
    "convert to webp",
    "cloudconvert free alternative",
    "toolout file converter",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/file-converter",
  name: "ToolOut Universal File Converter",
  breadcrumbName: "Universal File Converter",
  description,
  applicationCategory: "MultimediaApplication",
  featureList: [
    "In-browser JPG, PNG, and WebP conversion via HTML5 Canvas",
    "Web Audio 16-bit PCM WAV extraction from browser-decodable tracks",
    "Client-side CSV and JSON format conversion with zero server upload",
  ],
  faqs: [
    {
      question: "Which audio and video formats can be converted to WAV?",
      answer:
        "Conversion relies on your browser's native Web Audio decoder (AudioContext.decodeAudioData). Common MP4, WebM, WAV, MP3, OGG, and AAC tracks supported by your browser decode directly into 16-bit PCM WAV.",
    },
    {
      question: "Do I need FFmpeg or server uploads to convert files?",
      answer:
        "No. Images convert via the HTML5 Canvas API, audio extracts via Web Audio API, and CSV/JSON converts in pure JavaScript — everything stays 100% on your device.",
    },
    {
      question: "What happens to transparent areas when converting PNG to JPG?",
      answer:
        "JPEG does not support transparency, so transparent pixels are automatically filled with solid white before encoding.",
    },
  ],
});

export default function FileConverterLayout({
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
