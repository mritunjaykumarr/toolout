import type { BlogPost } from "./blog-posts";
import { EXAM_SOURCES } from "./examSpecs";

const author = {
  name: "Mritunjay Kumar",
  role: "Founder & Software Engineer at ToolOut",
};
const relatedTool = {
  name: "Govt Exam Photo & Signature Resizer",
  href: "/tools/exam-photo-resizer",
};
const source = (key: keyof typeof EXAM_SOURCES) => ({ ...EXAM_SOURCES[key] });

// Figures come from the official documents in EXAM_SOURCES. Keep both files in step.
export const EXAM_GUIDES: BlogPost[] = [
  {
    slug: "ssc-upsc-ibps-exam-photo-signature-size-guide",
    title: "Exam Photo & Signature Size 2026: SSC, UPSC, RRB, IBPS, NTA",
    description:
      "Photo and signature limits for SSC, UPSC, RRB NTPC, IBPS, NEET, JEE Main, CUET and UGC NET, taken from official notices, with links.",
    publishedAt: "2026-11-18",
    updatedAt: "2026-12-17",
    readTime: "5 min read",
    category: "Exams & Identity",
    author,
    relatedTool,
    quickAnswer:
      "SSC and RRB NTPC forms no longer take a photo file. They use your camera, and you upload only a signature: 10–20 KB for SSC and 30–49 KB for RRB. UPSC wants a 20–200 KB photo and one 20–100 KB image with three signatures. IBPS wants a 20–50 KB photo and a 10–20 KB signature.",
    keyPoints: [
      "Check whether your form takes a live photo before you visit a studio.",
      "Look at the minimum size as well as the maximum. Many signatures fail because the file is too small.",
      "Use the limits in your own notice. Two exams from the same body can have different numbers.",
      "Save as JPG or JPEG. Renaming a PNG or HEIC file does not convert it.",
    ],
    keywords: [
      "exam photo signature size 2026",
      "ssc signature size 10kb to 20kb",
      "rrb ntpc signature size 30kb to 49kb",
      "upsc photo size 20kb to 200kb",
      "ibps photo size 200x230",
    ],
    toolPaths: ["/tools/exam-photo-resizer", "/tools/age-calculator", "/tools/doc-to-pdf"],
    content: [
      "Many websites still repeat photo rules that SSC and the railways have dropped. The numbers below come from the official documents listed at the end of this page, checked on 17 December 2026.",
    ],
    table: {
      caption: "Upload limits from the official documents listed below. Your own notice always comes first.",
      headers: ["Exam", "Photo", "Signature", "Also note"],
      rows: [
        ["SSC CGL, CHSL, JE 2026", "Taken live in the form", "JPEG, 10–20 KB, about 6 × 2 cm", "A photo of an old photograph is rejected"],
        ["UPSC", "JPG, 20–200 KB", "JPG, 20–100 KB, 350–500 px", "Three signatures in one image, plus a live photo"],
        ["RRB NTPC (CEN 07/2025)", "Taken live in the form", "JPG, 30–49 KB, at least 140 × 60 px", "Scan at 100 DPI or more"],
        ["IBPS (CRP SPL-XVI)", "JPG, 20–50 KB, 200 × 230 px preferred", "JPG, 10–20 KB, 140 × 60 px preferred", "Thumb impression and handwritten declaration"],
        ["NEET UG 2026, JEE Main", "JPG, 10–200 KB", "JPG, 10–100 KB", "White background, 80% of face visible, plus a live photo"],
        ["CUET UG 2026, UGC NET", "JPG, 10–200 KB", "JPG, 10–50 KB", "Lower signature limit than NEET"],
      ],
    },
    sections: [
      {
        heading: "If your form takes a live photo",
        paragraphs: [
          "You cannot prepare this photo in advance, so prepare the place instead. SSC asks for good light, a plain background and the camera at eye level. Remove your cap and spectacles, and look straight ahead.",
          "Do not hold a printed photo in front of the camera. SSC says these applications will be rejected, and RRB does not permit existing photos.",
        ],
      },
      {
        heading: "How to make the signature file",
        paragraphs: [],
        steps: [
          "Sign on plain white, unlined paper. Black ink is the safest choice. Use your normal running signature and not capital letters.",
          "Photograph it from directly above in daylight, so there is no shadow across the paper.",
          "Crop close to the signature, leaving a small white edge.",
          "Open the resizer, pick your exam, choose Signature and upload the picture.",
          "Check that the size is inside the limit, download the file, and open it once before you submit.",
        ],
      },
      {
        heading: "Why the SSC signature size looks different on other sites",
        paragraphs: [
          "The 2026 CGL notice gives two sizes. Paragraph 9.6 says about 6 cm by 2 cm, while another part of the same notice says about 4 cm by 2 cm. The 2026 CHSL and JE notices say 6 cm by 2 cm. All of them agree on 10 to 20 KB. If the upload page shows its own size, follow that page.",
        ],
      },
    ],
    sources: [
      source("ssc"),
      {
        label: "SSC CGL 2026 notice",
        url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf",
      },
      source("upsc"),
      source("rrb"),
      source("ibps"),
      source("neet"),
      source("jee"),
      source("cuet"),
      source("ugcNet"),
    ],
  },
  {
    slug: "upsc-three-signatures-one-image",
    title: "UPSC Three Signatures in One Image: Size and Steps",
    description:
      "UPSC asks for three signatures, one below the other, in a single JPG of 20–100 KB and 350–500 pixels. Here is how to make it on a phone.",
    publishedAt: "2026-12-17",
    readTime: "3 min read",
    category: "Exams & Identity",
    author,
    relatedTool,
    quickAnswer:
      "Sign three times, one below the other, in black ink on plain white paper. Take one picture of all three. Save it as a JPG between 20 KB and 100 KB, with each side between 350 and 500 pixels, and name the file signature.",
    keyPoints: [
      "One image with exactly three signatures, not three separate files.",
      "Black ink on plain white paper, with clear space between the signatures.",
      "The file name matters. UPSC asks for signature and photo.",
    ],
    keywords: [
      "upsc three signature image",
      "upsc triple signature size",
      "upsc signature 20kb to 100kb",
      "upsc signature 350 to 500 pixels",
    ],
    toolPaths: ["/tools/exam-photo-resizer", "/tools/age-calculator"],
    content: [
      "UPSC's application form now needs a signature picture that looks different from most other exams. A single signature, or three signatures side by side, does not match the instructions.",
    ],
    sections: [
      {
        heading: "Make the picture",
        paragraphs: [],
        steps: [
          "Take a plain white sheet. Lined or coloured paper leaves marks behind the ink.",
          "Sign three times in a column. Leave about a finger's width between signatures so that the loops do not touch.",
          "Place the sheet near a window and photograph it from directly above.",
          "Crop the picture so the three signatures fill most of it. A shape slightly taller than it is wide works best.",
          "In the resizer, choose UPSC, then Signature. The preset makes a 400 × 500 pixel JPG inside the 20–100 KB limit.",
          "Rename the download to signature before you upload it.",
        ],
      },
      {
        heading: "If the form does not accept it",
        paragraphs: [
          "First check the file name and the extension. UPSC's document list says that a file with any other name, format or size will not be uploaded.",
          "Next check the minimum. Thin ink on white paper compresses very well, so a clean signature can fall below 20 KB. The resizer adds empty filler data to reach the minimum without changing the picture.",
          "If the paper looks grey in the preview, raise the contrast a little. Stop before thin strokes begin to break.",
        ],
      },
      {
        heading: "Prepare the photo at the same time",
        paragraphs: [
          "The photo is a separate JPG of 20 to 200 KB, named photo. UPSC wants the face to cover about three quarters of the picture. The form also takes a live photo, so apply on a device with a working camera.",
        ],
      },
    ],
    sources: [
      source("upsc"),
      {
        label: "UPSC instructions for uploading documents",
        url: "https://upsconline.nic.in/caf/assets/PDF/Instructions%20for%20uploading%20documents-new-2.pdf",
      },
    ],
  },
  {
    slug: "increase-signature-photo-size-kb",
    title: "Signature Too Small? How to Increase JPG Size in KB",
    description:
      "Forms that ask for 10–20 KB or 30–49 KB also reject small files. See measured signature sizes and how to reach the minimum safely.",
    publishedAt: "2026-12-17",
    readTime: "4 min read",
    category: "Exams & Identity",
    author,
    relatedTool,
    quickAnswer:
      "A signature is mostly white paper, so its JPG file is very small. Save it at high quality first. If it is still under the minimum, add filler data to the file. The picture stays the same and only the size in KB goes up.",
    keyPoints: [
      "Pixels and KB are different. A form can check both.",
      "Do not enlarge the picture past the pixel size in your notice.",
      "Do not convert the file again after you reach the right size, because that can shrink it.",
    ],
    keywords: [
      "increase signature size in kb",
      "increase jpg size to 10kb",
      "signature less than 10 kb",
      "increase image size to 30kb",
    ],
    toolPaths: ["/tools/exam-photo-resizer", "/tools/image-resizer"],
    content: [
      "Most advice is about making a file smaller. For signatures the problem is often the opposite. The form says 10 to 20 KB, and your clean, correctly sized signature is only 3 KB.",
      "To see how common this is, we drew a simple black signature on a white background and saved it in Chrome at several sizes. No filler data was added.",
    ],
    table: {
      caption: "Our test with one computer-drawn signature, December 2026. Real scans with paper texture are usually larger.",
      headers: ["Pixel size", "JPG at 90% quality", "JPG at 98% quality"],
      rows: [
        ["140 × 60 (IBPS preferred)", "2.4 KB", "3.1 KB"],
        ["280 × 120", "5.3 KB", "7.4 KB"],
        ["472 × 157 (about 6 × 2 cm at 200 DPI)", "8.3 KB", "11.6 KB"],
        ["420 × 240", "10.7 KB", "15.7 KB"],
      ],
    },
    sections: [
      {
        heading: "What the numbers mean",
        paragraphs: [
          "At the 140 × 60 size that IBPS prefers, even 98% quality gave about 3 KB, while the form asks for at least 10 KB. At 420 × 240, the file was still about half of the 30 KB that RRB asks for. Quality alone could not fix either one.",
        ],
      },
      {
        heading: "How to reach the minimum",
        paragraphs: [],
        steps: [
          "Open the resizer and choose your exam, so both limits are set.",
          "Choose Signature and upload a clear picture.",
          "The tool saves at high quality. If the file is too small, it adds blank comment data inside the JPG.",
          "Check the result. It tells you when filler data was added.",
          "Upload that exact file. Sending it through WhatsApp or an image editor can compress it again.",
        ],
      },
      {
        heading: "Is filler data safe?",
        paragraphs: [
          "The JPG format has a place for comments, and image viewers skip it. Your signature looks the same. A few forms may process files in their own way, so check the preview the form shows after you upload.",
          "If your form has no minimum, you do not need this step.",
        ],
      },
    ],
    sources: [source("ibps"), source("rrb"), source("ssc")],
  },
];
