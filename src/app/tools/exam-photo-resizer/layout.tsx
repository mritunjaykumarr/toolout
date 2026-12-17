import { pageMetadata } from "@/lib/seo";
import { buildToolJsonLd } from "@/lib/tool-schema";
import JsonLdScript from "@/components/JsonLdScript";
import { EXAM_FAQS } from "@/lib/examSpecs";
import type { Metadata } from "next";

const title = "Exam Photo & Signature Resizer 2026: SSC, UPSC, RRB | ToolOut";
const description =
  "Resize exam photos and signatures to the 2026 limits: SSC signature 10–20 KB, RRB 30–49 KB, UPSC photo 20–200 KB. Free, with no upload.";

export const metadata: Metadata = {
  ...pageMetadata("/tools/exam-photo-resizer", title, description),
  keywords: [
    "exam photo resizer",
    "ssc signature resizer 10kb to 20kb",
    "signature resizer 10 to 20 kb",
    "govt exam photo compressor",
    "upsc photo signature resize online",
    "photo resizer with name and date",
    "increase jpg size in kb",
    "ibps photo signature size",
    "rrb signature 30kb to 49kb",
    "upsc three signature image size",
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
    "Presets for SSC, UPSC, RRB, IBPS, NEET, JEE Main, CUET and UGC NET",
    "JPEG output between a minimum and maximum size in KB",
    "Signature background cleaner that keeps the original proportions",
    "Optional name and date strip",
    "100% client-side HTML5 Canvas processing with zero uploads",
  ],
  faqs: EXAM_FAQS,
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
