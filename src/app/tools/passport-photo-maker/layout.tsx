import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata(
    "/tools/passport-photo-maker",
    "Passport Size Photo Maker Online (Printable 4x6 & A4 Sheets) | ToolOut",
    "Free online passport size photo maker. Crop to 35x45mm or 2x2 inch, change background to white/blue, and generate printable 4x6 (8 photos) or A4 sheets with cutting borders. Print ready PDF & JPEG download."
  ),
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

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How many passport photos fit on a 4x6 inch paper?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A standard 4x6 inch photo sheet comfortably fits 8 passport size photos (35x45 mm) arranged in 2 columns and 4 rows with cutting borders, or 6 photos in 2x3 grid with extra margins.",
      },
    },
    {
      "@type": "Question",
      name: "What paper should I use to print passport photos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For best results, use glossy or matte 4x6 inch inkjet photo paper (180 to 250 GSM) on an Epson, Canon, or HP color printer, or standard A4 paper at cyber cafes.",
      },
    },
    {
      "@type": "Question",
      name: "What is the standard passport photo size in India and the US?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "In India, standard passport, visa, and competitive exam photos are 3.5 cm x 4.5 cm (35 mm x 45 mm). For US Visas, Green Cards, and OCI applications, the standard size is 2 x 2 inches (51 mm x 51 mm) square.",
      },
    },
  ],
};

export default function PassportPhotoMakerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
