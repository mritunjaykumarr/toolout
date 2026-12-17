// Upload limits copied from official notices. Update SPECS_CHECKED_ON only after re-reading them.
// Pixel sizes marked "our choice" in a note are not set by the notice.

export const SPECS_CHECKED_ON = "17 December 2026";

export const EXAM_SOURCES = {
  ssc: {
    label: "SSC CHSL 2026 notice",
    url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsle_2026.pdf",
  },
  upsc: {
    label: "UPSC photo and signature instructions",
    url: "https://upsconline.nic.in/caf/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
  },
  rrb: {
    label: "RRB FAQ for CEN 07/2025 (NTPC)",
    url: "https://www.rrbkolkata.gov.in/file/FAQs%20CEN_07_2025_NTPC%20UG_Hindi_English.pdf",
  },
  ibps: {
    label: "IBPS CRP SPL-XVI notice, June 2026",
    url: "https://www.ibps.in/wp-content/uploads/Detailed-Notification-CRP-SPL-XVI_Final_V1_30.06.2026.pdf",
  },
  neet: {
    label: "NEET (UG) 2026 bulletin",
    url: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/20260208939209382.pdf",
  },
  jee: {
    label: "JEE (Main) bulletin, October 2026",
    url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
  },
  cuet: {
    label: "CUET (UG) 2026 bulletin",
    url: "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf",
  },
  ugcNet: {
    label: "UGC NET December 2026 bulletin",
    url: "https://cdnbbsr.s3waas.gov.in/s301eee509ee2f68dc6014898c309e86bf/uploads/2026/10/202610081852912625.pdf",
  },
} as const;

export interface ExamPreset {
  id: string;
  name: string;
  category: string;
  photoWidth: number;
  photoHeight: number;
  photoMinKb: number;
  photoMaxKb: number;
  sigWidth: number;
  sigHeight: number;
  sigMinKb: number;
  sigMaxKb: number;
  /** The form captures the photograph itself, so no photo file is uploaded. */
  livePhotoOnly?: boolean;
  photoNote: string;
  signatureNote: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export const EXAM_PRESETS: ExamPreset[] = [
  {
    id: "ssc",
    name: "SSC (CGL, CHSL, GD, JE)",
    category: "Central Govt",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 472,
    sigHeight: 157,
    sigMinKb: 10,
    sigMaxKb: 20,
    livePhotoOnly: true,
    photoNote:
      "SSC forms open your camera and take the photo. A photo of an old photograph is rejected. You only need to prepare a signature file.",
    signatureNote:
      "JPEG, 10–20 KB, about 6 cm wide and 2 cm high. SSC gives centimetres, so 472×157 pixels (200 DPI) is our choice.",
    sourceLabel: EXAM_SOURCES.ssc.label,
    sourceUrl: EXAM_SOURCES.ssc.url,
  },
  {
    id: "upsc",
    name: "UPSC (CSE, NDA, CDS)",
    category: "Central Govt",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 200,
    sigWidth: 400,
    sigHeight: 500,
    sigMinKb: 20,
    sigMaxKb: 100,
    photoNote:
      "JPG, 20–200 KB, with your face covering about three quarters of the photo. Name the file photo. UPSC also takes a live photo in the form. The pixel size is our choice.",
    signatureNote:
      "Sign three times, one below the other, in black ink on white paper. Upload all three as one JPG of 20–100 KB, 350 to 500 pixels, named signature.",
    sourceLabel: EXAM_SOURCES.upsc.label,
    sourceUrl: EXAM_SOURCES.upsc.url,
  },
  {
    id: "ibps",
    name: "IBPS / SBI Bank Exams",
    category: "Banking",
    photoWidth: 200,
    photoHeight: 230,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 140,
    sigHeight: 60,
    sigMinKb: 10,
    sigMaxKb: 20,
    photoNote: "JPG, 20–50 KB. 200×230 pixels is the preferred size in the notice.",
    signatureNote:
      "JPG, 10–20 KB. 140×60 pixels is the preferred size. A signature in capital letters is not accepted.",
    sourceLabel: EXAM_SOURCES.ibps.label,
    sourceUrl: EXAM_SOURCES.ibps.url,
  },
  {
    id: "railway",
    name: "RRB Railway (NTPC)",
    category: "Railways",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 420,
    sigHeight: 240,
    sigMinKb: 30,
    sigMaxKb: 49,
    livePhotoOnly: true,
    photoNote:
      "RRB forms take the photo live with a webcam or phone camera. Uploading an existing photo is not permitted.",
    signatureNote:
      "JPG, 30–49 KB, at least 140×60 pixels. We use 420×240 because it matches the 35×20 mm box in the form. Other RRB notices can differ.",
    sourceLabel: EXAM_SOURCES.rrb.label,
    sourceUrl: EXAM_SOURCES.rrb.url,
  },
  {
    id: "neet",
    name: "NEET UG / JEE Main",
    category: "Entrance",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 10,
    photoMaxKb: 200,
    sigWidth: 350,
    sigHeight: 150,
    sigMinKb: 10,
    sigMaxKb: 100,
    photoNote:
      "JPG, 10–200 KB, white background, with 80% of the face visible including the ears. A live photo is also taken. The pixel size is our choice.",
    signatureNote: "JPG, 10–100 KB, clearly legible. The pixel size is our choice.",
    sourceLabel: EXAM_SOURCES.neet.label,
    sourceUrl: EXAM_SOURCES.neet.url,
  },
  {
    id: "cuet",
    name: "CUET UG / UGC NET",
    category: "Entrance",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 10,
    photoMaxKb: 200,
    sigWidth: 350,
    sigHeight: 150,
    sigMinKb: 10,
    sigMaxKb: 50,
    photoNote:
      "JPG, 10–200 KB, white background, with 80% of the face visible including the ears. A live photo is also taken. The pixel size is our choice.",
    signatureNote:
      "JPG, 10–50 KB. This is lower than the 100 KB limit for NEET and JEE Main. The pixel size is our choice.",
    sourceLabel: EXAM_SOURCES.cuet.label,
    sourceUrl: EXAM_SOURCES.cuet.url,
  },
  {
    id: "police",
    name: "State Police / Other",
    category: "Starting point",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 300,
    sigHeight: 150,
    sigMinKb: 10,
    sigMaxKb: 20,
    photoNote:
      "Each state sets its own limits, so these are only starting numbers. Read your notice and change the boxes below.",
    signatureNote:
      "Each state sets its own limits, so these are only starting numbers. Read your notice and change the boxes below.",
  },
];

export const EXAM_FAQS: { question: string; answer: string }[] = [
  {
    question: "Do I upload a photo for SSC exams in 2026?",
    answer:
      "No. The 2026 CGL, CHSL and JE notices say the form takes your photograph live through the camera. You upload only a scanned signature: JPEG, 10 to 20 KB, about 6 cm wide and 2 cm high.",
  },
  {
    question: "What is the photo and signature size for UPSC?",
    answer:
      "The photo is a JPG of 20 to 200 KB with the face covering about 75% of the picture. The signature file is a JPG of 20 to 100 KB, 350 to 500 pixels, showing three signatures one below the other.",
  },
  {
    question: "What is the signature size for RRB NTPC?",
    answer:
      "JPG or JPEG between 30 KB and 49 KB, at least 140 pixels wide and 60 pixels high. A 50 KB file is over the limit. The photograph is taken live.",
  },
  {
    question: "My signature is only 3 KB. How can I reach 10 KB?",
    answer:
      "Choose your exam and upload the signature. The tool saves it at high quality, then adds empty filler data if the file is still below the minimum. This changes the file size, not the picture.",
  },
  {
    question: "Do I need a name and date on the photo?",
    answer:
      "Only if your own notice asks for it. The strip is off by default, and you can turn it on for a form that needs it.",
  },
  {
    question: "Are my photo and signature uploaded to ToolOut?",
    answer:
      "No. The resizing happens inside your browser and the files are not sent to our server.",
  },
];
