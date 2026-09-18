import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Passport Size Photo Maker Online (Printable 4x6 & A4 Sheets) | ToolOut",
  description:
    "Free online passport size photo maker. Crop to 35x45mm or 2x2 inch, change background to white/blue, and generate printable 4x6 (8 photos) or A4 sheets with cutting borders. Print ready PDF & JPEG download.",
  keywords: [
    "passport size photo maker",
    "passport photo sheet 4x6 online free",
    "printable passport size photo 8 on 4x6",
    "passport photo maker a4 sheet",
    "online passport photo with background change",
    "35x45 mm photo maker online",
    "2x2 inch us visa photo maker",
    "indian passport photo maker free",
    "cyber cafe passport photo maker",
    "print 8 passport photos on 4x6 sheet",
    "passport photo cut lines border"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/passport-photo-maker",
  },
  openGraph: {
    title: "Passport Size Photo Maker (Printable 4x6 & A4 Grid Sheet) | ToolOut",
    description:
      "Generate studio-quality passport photos and printable multi-photo sheets on 4x6 photo paper or A4 sheets with cutting guidelines. 100% free & client-side.",
    url: "https://toolout.online/tools/passport-photo-maker",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Passport Photo Grid Sheet Maker Online | ToolOut",
    description: "Make 8 passport photos on 4x6 paper or 16 on A4 sheet with cutting borders. Instant PDF/JPEG download.",
  },
};

export default function PassportPhotoMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
