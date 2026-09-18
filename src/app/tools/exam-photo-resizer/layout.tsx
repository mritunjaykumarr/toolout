import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Govt Exam Photo & Signature Resizer Online (SSC, UPSC, IBPS, Police) | ToolOut",
  description:
    "Free online photo and signature resizer for government exams (SSC, UPSC, IBPS, Railway, NEET, State Police). Compress to exact 20KB–50KB or 10KB–20KB, add Candidate Name and Date of Photo (DOP) stamp. 100% private in-browser.",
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
  ],
  alternates: {
    canonical: "https://toolout.online/tools/exam-photo-resizer",
  },
  openGraph: {
    title: "Govt Exam Photo & Signature Resizer (Exact KB + Name & Date Stamp) | ToolOut",
    description:
      "Resize and compress candidate photos & signatures to exact government portal requirements (SSC, UPSC, Banking, Railway). Add Name and Date stamp. 100% client-side.",
    url: "https://toolout.online/tools/exam-photo-resizer",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Govt Exam Photo & Signature Resizer | ToolOut",
    description: "Resize photos & signatures for SSC, UPSC, IBPS & police forms. Compress to exact 20-50 KB & 10-20 KB.",
  },
};

export default function ExamPhotoResizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
