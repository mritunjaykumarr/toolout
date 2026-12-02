import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import type { Metadata } from "next";

const title = "Govt Exam Photo & Signature Resizer (20–50KB) | ToolOut";
const description =
  "Resize SSC, UPSC, IBPS & Railway photos to 20–50KB and signatures to 10–20KB with Name & Date of Photo (DOP) stamp in your browser. Zero uploads.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/exam-photo-resizer", title, description),
  keywords: [
    "exam photo resizer",
    "ssc photo resizer 20kb to 50kb",
    "signature resizer 10 to 20 kb",
    "govt exam photo compressor",
    "upsc photo signature resize online",
    "photo resizer with name and date",
    "dop photo editor online free",
    "ibps photo signature size",
    "railway photo resizer online",
    "ssc cgl photo signature size converter",
    "police bharti photo resizer",
    "cyber cafe photo resizer online",
  ],
};

const jsonLd = buildToolJsonLd({
  path: "/tools/exam-photo-resizer",
  name: "ToolOut Govt Exam Photo & Signature Resizer",
  breadcrumbName: "Exam Photo & Signature Resizer",
  description,
  applicationCategory: "UtilitiesApplication",
  featureList: [
    "Presets for SSC, UPSC, IBPS, Railway RRB, NTA NEET/JEE, and State Police",
    "Exact KB compression targeting 20-50 KB photos and 10-20 KB signatures",
    "Optional Name and Date of Photo (DOP) banner stamp",
    "Signature background cleaner and contrast slider",
    "100% client-side HTML5 Canvas processing with zero uploads",
  ],
  faqs: [
    {
      question: "What is the standard photo and signature size for SSC exams?",
      answer:
        "For SSC (CGL, CHSL, MTS, GD), photographs must be in JPEG format between 20 KB and 50 KB with dimensions 3.5 cm x 4.5 cm (350x450 px). Signatures must be between 10 KB and 20 KB with dimensions 4.0 cm x 2.0 cm (400x200 px).",
    },
    {
      question: "Why do exam portals reject uploaded photos?",
      answer:
        "The three most common causes of rejection are: (1) File size above 50 KB or below 20 KB, (2) Aspect ratio distortion or wrong pixel dimensions, and (3) Signatures with dark grey paper shadows or yellow tints. ToolOut prevents all three automatically.",
    },
    {
      question: "How do I add Name and Date of Photo (DOP)?",
      answer:
        'Enable the "Add Name & Date Stamp" toggle in the form, type your full name, and pick your photo date. The tool renders a crisp standardized high-contrast banner at the base of your photograph.',
    },
    {
      question: "Is it safe to upload my signature and personal photo here?",
      answer:
        "Yes, 100%. ToolOut runs entirely inside your client browser using the HTML5 Canvas API. Your files and photos never leave your device and are never uploaded to any remote server.",
    },
  ],
});

export default function ExamPhotoResizerLayout({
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
