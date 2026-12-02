import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Passport Photo Grid Maker (4x6 & A4 Print Sheet) | ToolOut";
const description =
  "Create 35x45mm Indian passport or 2x2 US visa photos and arrange 8 on 4x6 or 16 on A4 sheets with cut lines. Download PDF or JPEG in your browser.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/passport-photo-maker", title, description),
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
    "passport photo cut lines border",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/passport-photo-maker",
  name: "ToolOut Passport Photo Grid Sheet Maker",
  breadcrumbName: "Passport Photo Grid Sheet",
  description,
  applicationCategory: "MultimediaApplication",
  featureList: [
    "35x45 mm India & visa and 2x2 inch US passport presets",
    "4x6 (6 or 8 photos) and A4 printable grid layouts",
    "Adjustable cut lines and background color framing",
    "Direct high-DPI JPEG & printable PDF download",
  ],
  faqs: [
    {
      question: "How many passport photos fit on a 4x6 inch paper?",
      answer:
        "A standard 4x6 inch photo sheet comfortably fits 8 passport size photos (35x45 mm) arranged in 2 columns and 4 rows with cutting borders, or 6 photos in 2x3 grid with extra margins.",
    },
    {
      question: "What paper should I use to print passport photos?",
      answer:
        "For best results, use glossy or matte 4x6 inch inkjet photo paper (180 to 250 GSM) on an Epson, Canon, or HP color printer, or standard A4 paper at cyber cafes.",
    },
    {
      question: "What is the standard passport photo size in India and the US?",
      answer:
        "In India, standard passport, visa, and competitive exam photos are 3.5 cm x 4.5 cm (35 mm x 45 mm). For US Visas, Green Cards, and OCI applications, the standard size is 2 x 2 inches (51 mm x 51 mm) square.",
    },
  ],
});

export default function PassportPhotoMakerLayout({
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
