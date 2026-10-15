import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/passport-photo-maker", "Passport Size Photo Maker Online (Printable 4x6 & A4 Sheets) | ToolOut", "Free online passport size photo maker. Crop to 35x45mm or 2x2 inch, change background to white/blue, and generate printable 4x6 (8 photos) or A4 sheets with cutting borders. Print ready PDF & JPEG download."),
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
  ]
};

export default function PassportPhotoMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
