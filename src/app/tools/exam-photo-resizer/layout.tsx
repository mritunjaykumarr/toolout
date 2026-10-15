import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/exam-photo-resizer", "Govt Exam Photo & Signature Resizer Online (SSC, UPSC, IBPS, Police) | ToolOut", "Free online photo and signature resizer for government exams (SSC, UPSC, IBPS, Railway, NEET, State Police). Compress to exact 20KB–50KB or 10KB–20KB, add Candidate Name and Date of Photo (DOP) stamp. 100% private in-browser."),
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
    "cyber cafe photo resizer online"
  ]
};

export default function ExamPhotoResizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
