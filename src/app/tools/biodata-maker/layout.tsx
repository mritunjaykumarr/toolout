import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Biodata Maker Online (Marriage & Job Biodata PDF) | ToolOut",
  description:
    "Create beautiful marriage (matrimonial/shaadi) biodata and simple job biodata online for free. Elegant traditional Vedic, Islamic, and modern themes with photo upload. Download 1-page print-ready PDF & WhatsApp image instantly.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/biodata-maker",
  },
  openGraph: {
    title: "Free Biodata Maker Online (Matrimonial & Job Biodata PDF) | ToolOut",
    description:
      "Design marriage and job biodatas with photo in seconds. Traditional & modern templates, instant 1-page PDF export, and WhatsApp image download. 100% free.",
    url: "https://toolout.online/tools/biodata-maker",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Biodata Maker Online | ToolOut",
    description: "Create marriage and job biodatas with photo. Download 1-page PDF & WhatsApp image.",
  },
};

export default function BiodataMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
