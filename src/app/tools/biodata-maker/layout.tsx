import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/biodata-maker", "Free Biodata Maker Online (Marriage & Job Biodata PDF) | ToolOut", "Create beautiful marriage (matrimonial/shaadi) biodata and simple job biodata online for free. Elegant traditional Vedic, Islamic, and modern themes with photo upload. Download 1-page print-ready PDF & WhatsApp image instantly."),
  keywords: [
    "biodata maker",
    "marriage biodata maker online free",
    "free matrimonial biodata format download",
    "shaadi biodata maker with photo",
    "job biodata maker online",
    "hindu marriage biodata format",
    "muslim matrimonial biodata maker",
    "biodata format in english pdf",
    "biodata maker for cyber cafe",
    "simple job biodata maker free",
    "1 page biodata pdf download"
  ]
};

export default function BiodataMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
