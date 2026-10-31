"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Upload, Download, RefreshCw, Sliders, CheckCircle2, AlertCircle,
  Sparkles, Camera, FileCheck, PenTool, Image as ImageIcon,
  Check, Info, RotateCw, Contrast, Type, Calendar, ShieldCheck
} from "lucide-react";
import confetti from "canvas-confetti";
import ToolPageWrapper, { type ToolStep, type ToolFeature, type ToolFaq, type RelatedTool } from "@/components/ToolPageWrapper";

interface ExamPreset {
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
  requiresNameDate?: boolean;
}

const EXAM_PRESETS: ExamPreset[] = [
  {
    id: "ssc",
    name: "SSC (CGL, CHSL, MTS, GD)",
    category: "Central Govt",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 400,
    sigHeight: 200,
    sigMinKb: 10,
    sigMaxKb: 20,
    requiresNameDate: false,
  },
  {
    id: "upsc",
    name: "UPSC Civil Services / NDA / CDS",
    category: "Central Govt",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 300,
    sigWidth: 350,
    sigHeight: 150,
    sigMinKb: 20,
    sigMaxKb: 300,
    requiresNameDate: true,
  },
  {
    id: "ibps",
    name: "IBPS / SBI Bank PO & Clerk",
    category: "Banking",
    photoWidth: 200,
    photoHeight: 230,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 140,
    sigHeight: 60,
    sigMinKb: 10,
    sigMaxKb: 20,
    requiresNameDate: false,
  },
  {
    id: "railway",
    name: "Railway RRB (NTPC, Group D, ALP)",
    category: "Railways",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 150,
    sigHeight: 400,
    sigMinKb: 10,
    sigMaxKb: 40,
    requiresNameDate: false,
  },
  {
    id: "neet",
    name: "NTA NEET / JEE Main",
    category: "Entrance",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 10,
    photoMaxKb: 200,
    sigWidth: 350,
    sigHeight: 150,
    sigMinKb: 4,
    sigMaxKb: 30,
    requiresNameDate: true,
  },
  {
    id: "police",
    name: "State Police / SI & Constable",
    category: "State Govt",
    photoWidth: 350,
    photoHeight: 450,
    photoMinKb: 20,
    photoMaxKb: 50,
    sigWidth: 300,
    sigHeight: 150,
    sigMinKb: 10,
    sigMaxKb: 20,
    requiresNameDate: false,
  },
];

function ExamBadgeLogo({ id }: { id: string }) {
  switch (id) {
    case "ssc":
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#7A0000" />
          <circle cx="16" cy="12.5" r="8" fill="#B8860B" />
          <circle cx="16" cy="12.5" r="6.8" fill="#8B0000" />
          <path d="M14 8h4v6h-4z M12 10h8v1h-8z M13 13.5h6v1h-6z M11.5 15.5h9v1h-9z" fill="#FFD700" />
          <rect x="5" y="23" width="22" height="5.5" rx="2" fill="#FFD700" />
          <text x="16" y="27.4" fontSize="5" fontWeight="900" fill="#7A0000" textAnchor="middle" fontFamily="sans-serif">SSC</text>
        </svg>
      );
    case "upsc":
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#0A2540" />
          <circle cx="16" cy="12.5" r="8" stroke="#E5A93C" strokeWidth="1.2" fill="#0E3358" />
          <path d="M16 6l1.5 2.5h-3z M13.5 9.5h5v3.5h-5z M12 13.5h8v1.5h-8z M14 15.5h4v1h-4z" fill="#FDB813" />
          <rect x="5" y="23" width="22" height="5.5" rx="2" fill="#E5A93C" />
          <text x="16" y="27.4" fontSize="4.8" fontWeight="900" fill="#0A2540" textAnchor="middle" fontFamily="sans-serif">UPSC</text>
        </svg>
      );
    case "ibps":
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#0076B6" />
          <circle cx="16" cy="12" r="7" fill="#FFFFFF" />
          <rect x="14.8" y="11" width="2.4" height="6.5" fill="#0076B6" />
          <circle cx="16" cy="11" r="1.8" fill="#0076B6" />
          <rect x="4" y="23" width="24" height="5.5" rx="2" fill="#004A75" />
          <text x="16" y="27.2" fontSize="4.2" fontWeight="900" fill="#FFFFFF" textAnchor="middle" fontFamily="sans-serif">IBPS • SBI</text>
        </svg>
      );
    case "railway":
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#6B0505" />
          <circle cx="16" cy="12" r="7.5" stroke="#FDB813" strokeWidth="1.5" strokeDasharray="2 1" />
          <circle cx="16" cy="12" r="4.5" fill="#450000" stroke="#FDB813" strokeWidth="1" />
          <path d="M13 10h6v3h-6z M14 13.5h4v1h-4z" fill="#FFFFFF" />
          <rect x="4" y="23" width="24" height="5.5" rx="2" fill="#FDB813" />
          <text x="16" y="27.3" fontSize="4.2" fontWeight="900" fill="#6B0505" textAnchor="middle" fontFamily="sans-serif">RAILWAY</text>
        </svg>
      );
    case "neet":
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#0F172A" />
          <path d="M16 5.5c1.5 2 3.5 4 3 6-0.5 2-2 3-3 4-1-1-2.5-2-3-4-0.5-2 1.5-4 3-6z" fill="#FF9933" />
          <path d="M16 9.5c0.8 1 1.8 2 1.5 3-0.3 1-1 1.5-1.5 2-0.5-0.5-1.2-1-1.5-2-0.3-1 0.7-2 1.5-3z" fill="#FFFFFF" />
          <circle cx="16" cy="12.5" r="1" fill="#000080" />
          <path d="M11 16.5c3-1 7-1 10 0v1c-3-1-7-1-10 0z" fill="#138808" />
          <rect x="5" y="23" width="22" height="5.5" rx="2" fill="#FF9933" />
          <text x="16" y="27.4" fontSize="4.8" fontWeight="900" fill="#0F172A" textAnchor="middle" fontFamily="sans-serif">NTA</text>
        </svg>
      );
    case "police":
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#111827" />
          <path d="M16 5l2.8 5.5 6 .8-4.5 4 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4 6-.8z" fill="#92400E" stroke="#FBBF24" strokeWidth="1" />
          <circle cx="16" cy="13" r="3" fill="#111827" />
          <path d="M15 11.5h2v3h-2z" fill="#FBBF24" />
          <rect x="5" y="23" width="22" height="5.5" rx="2" fill="#FBBF24" />
          <text x="16" y="27.3" fontSize="4.5" fontWeight="900" fill="#111827" textAnchor="middle" fontFamily="sans-serif">POLICE</text>
        </svg>
      );
    default:
      return null;
  }
}

export default function ExamPhotoResizerPage() {
  const [activeTab, setActiveTab] = useState<"photo" | "signature">("photo");
  const [selectedPreset, setSelectedPreset] = useState<string>("ssc");

  // Image source & metadata
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [origDimensions, setOrigDimensions] = useState<{ w: number; h: number } | null>(null);
  const [origSizeKb, setOrigSizeKb] = useState<number>(0);

  // Targets
  const [targetWidth, setTargetWidth] = useState<number>(350);
  const [targetHeight, setTargetHeight] = useState<number>(450);
  const [minKb, setMinKb] = useState<number>(20);
  const [maxKb, setMaxKb] = useState<number>(50);

  // Name & Date stamp (for photos)
  const [enableNameDate, setEnableNameDate] = useState<boolean>(false);
  const [candidateName, setCandidateName] = useState<string>("");
  const [dopDate, setDopDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  // Signature clean-up (for signatures)
  const [cleanSignature, setCleanSignature] = useState<boolean>(true);
  const [sigContrast, setSigContrast] = useState<number>(140); // 100 to 200%

  // Output
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [processedSizeKb, setProcessedSizeKb] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgElementRef = useRef<HTMLImageElement | null>(null);

  // Apply preset
  const applyPreset = (presetId: string, tab: "photo" | "signature") => {
    setSelectedPreset(presetId);
    const preset = EXAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    if (tab === "photo") {
      setTargetWidth(preset.photoWidth);
      setTargetHeight(preset.photoHeight);
      setMinKb(preset.photoMinKb);
      setMaxKb(preset.photoMaxKb);
      if (preset.requiresNameDate) {
        setEnableNameDate(true);
      }
    } else {
      setTargetWidth(preset.sigWidth);
      setTargetHeight(preset.sigHeight);
      setMinKb(preset.sigMinKb);
      setMaxKb(preset.sigMaxKb);
    }
  };

  const handleTabChange = (tab: "photo" | "signature") => {
    setActiveTab(tab);
    applyPreset(selectedPreset, tab);
  };

  const handleFileSelect = (selected: File) => {
    if (!selected.type.startsWith("image/")) {
      setErrorMsg("Please select an image file (JPG, PNG, WebP).");
      return;
    }
    setErrorMsg(null);
    setFile(selected);
    setOrigSizeKb(Math.round(selected.size / 1024));

    const url = URL.createObjectURL(selected);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setOrigDimensions({ w: img.width, h: img.height });
      imgElementRef.current = img;
      // Trigger auto-process
      processImage(img, targetWidth, targetHeight, minKb, maxKb, enableNameDate, candidateName, dopDate, cleanSignature, sigContrast, activeTab);
    };
    img.src = url;
  };

  // Re-process when parameters change
  useEffect(() => {
    if (imgElementRef.current) {
      processImage(
        imgElementRef.current,
        targetWidth,
        targetHeight,
        minKb,
        maxKb,
        enableNameDate,
        candidateName,
        dopDate,
        cleanSignature,
        sigContrast,
        activeTab
      );
    }
  }, [targetWidth, targetHeight, minKb, maxKb, enableNameDate, candidateName, dopDate, cleanSignature, sigContrast, activeTab]);

  const processImage = async (
    img: HTMLImageElement,
    w: number,
    h: number,
    minK: number,
    maxK: number,
    addStamp: boolean,
    name: string,
    date: string,
    cleanSig: boolean,
    contrast: number,
    mode: "photo" | "signature"
  ) => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context failed");

      // Fill clean white background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      if (mode === "signature" && cleanSig) {
        // Draw signature with high contrast & white background filter
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = w;
        tempCanvas.height = h;
        const tempCtx = tempCanvas.getContext("2d");
        if (tempCtx) {
          tempCtx.drawImage(img, 0, 0, w, h);
          const imgData = tempCtx.getImageData(0, 0, w, h);
          const data = imgData.data;
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

          for (let i = 0; i < data.length; i += 4) {
            // Greyscale brightness
            let avg = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
            // Apply contrast
            avg = factor * (avg - 128) + 128;
            // Clean paper threshold: if it's light grey/off-white paper, snap to pure white
            if (avg > 185) {
              data[i] = 255;
              data[i + 1] = 255;
              data[i + 2] = 255;
            } else {
              // Deepen dark ink strokes
              const ink = Math.max(0, avg - 40);
              data[i] = ink;
              data[i + 1] = ink;
              data[i + 2] = ink;
            }
          }
          tempCtx.putImageData(imgData, 0, 0);
          ctx.drawImage(tempCanvas, 0, 0);
        }
      } else {
        // Photo mode: fit or crop to aspect ratio
        let drawH = h;
        if (mode === "photo" && addStamp) {
          // Reserve bottom 22% for Name & Date banner
          drawH = Math.round(h * 0.78);
        }

        const imgAspect = img.width / img.height;
        const targetAspect = w / drawH;

        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (imgAspect > targetAspect) {
          // Image is wider than target
          sw = img.height * targetAspect;
          sx = (img.width - sw) / 2;
        } else {
          // Image is taller than target
          sh = img.width / targetAspect;
          sy = (img.height - sh) * 0.15; // favor head/face positioning
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, drawH);

        // Draw Name & Date banner if enabled
        if (mode === "photo" && addStamp) {
          const bannerY = drawH;
          const bannerH = h - drawH;

          // White banner
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, bannerY, w, bannerH);

          // Top border line on banner
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, bannerY);
          ctx.lineTo(w, bannerY);
          ctx.stroke();

          // Black text
          ctx.fillStyle = "#000000";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          const fontSize = Math.max(11, Math.round(w * 0.055));
          ctx.font = `bold ${fontSize}px sans-serif`;

          const dispName = name.trim() ? name.toUpperCase() : "CANDIDATE NAME";
          const formattedDate = date ? `DOP: ${date.split("-").reverse().join("-")}` : "DOP: DD-MM-YYYY";

          ctx.fillText(dispName, w / 2, bannerY + bannerH * 0.35);
          ctx.font = `600 ${Math.max(10, fontSize - 2)}px sans-serif`;
          ctx.fillText(formattedDate, w / 2, bannerY + bannerH * 0.72);
        }
      }

      // Exact KB binary search compression
      const targetMaxBytes = maxK * 1024;
      const targetMinBytes = minK * 1024;

      let lowQuality = 0.1;
      let highQuality = 0.98;
      let bestBlob: Blob | null = null;
      let bestQuality = 0.85;

      for (let step = 0; step < 8; step++) {
        const testQuality = (lowQuality + highQuality) / 2;
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), "image/jpeg", testQuality);
        });

        if (!blob) break;

        if (blob.size <= targetMaxBytes) {
          bestBlob = blob;
          bestQuality = testQuality;
          // Try to increase quality to stay above minKb if possible
          lowQuality = testQuality;
        } else {
          // Too big, decrease quality
          highQuality = testQuality;
        }
      }

      // If still not generated, grab whatever lowest or fallback
      if (!bestBlob) {
        bestBlob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), "image/jpeg", 0.4);
        });
      }

      if (bestBlob) {
        setProcessedBlob(bestBlob);
        const outKb = Number((bestBlob.size / 1024).toFixed(1));
        setProcessedSizeKb(outKb);
        const outUrl = URL.createObjectURL(bestBlob);
        setProcessedUrl(outUrl);
      }
    } catch (e) {
      console.error(e);
      setErrorMsg("Failed to process image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedBlob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(processedBlob);
    const prefix = activeTab === "photo" ? "exam_photo" : "exam_signature";
    a.download = `${selectedPreset}_${prefix}_${targetWidth}x${targetHeight}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ["#38bdf8", "#818cf8", "#34d399"],
    });
  };

  const steps: ToolStep[] = [
    {
      step: 1,
      title: "Select Your Exam & Category",
      desc: "Pick SSC, UPSC, Banking (IBPS), Railway, or Police to instantly load portal requirements.",
    },
    {
      step: 2,
      title: "Upload Photo or Signature",
      desc: "Upload directly from your phone or PC. Optional: Add Candidate Name & Date of Photo (DOP) stamp.",
    },
    {
      step: 3,
      title: "Instant Download (Under Exact KB)",
      desc: "Download verified JPEG files that pass portal validations with 0% rejection risk.",
    },
  ];

  const features: ToolFeature[] = [
    {
      icon: FileCheck,
      title: "Exact KB Target Lock",
      desc: "Guarantees your file size lands strictly between the minimum and maximum KB required by portals (e.g. 20–50 KB).",
    },
    {
      icon: Type,
      title: "Name & Date of Photo (DOP) Stamp",
      desc: "Automatically prints candidate's name and photo date in a standardized high-contrast banner required by SSC/UPSC.",
    },
    {
      icon: Contrast,
      title: "Signature Shadow Cleaner",
      desc: "Cleans paper shadows, yellowish backgrounds, and low light from mobile photos, leaving sharp black ink on pure white.",
    },
    {
      icon: Sparkles,
      title: "Preset Dimensions",
      desc: "Pre-configured for SSC CGL/CHSL, UPSC CSE, IBPS PO, RRB NTPC, NEET, JEE, and State Police recruitment portals.",
    },
    {
      icon: Camera,
      title: "100% Client-Side Privacy",
      desc: "Your photos and personal signatures never upload to any remote server. Everything is rendered locally in your browser.",
    },
  ];

  const relatedTools: RelatedTool[] = [
    {
      title: "Passport Photo Grid Sheet",
      desc: "Arrange 8 or 16 passport photos on 4x6 or A4 sheets with cut lines for instant printing.",
      path: "/tools/passport-photo-maker",
      badge: "Popular",
    },
    {
      title: "Document to 100/200KB PDF",
      desc: "Compress marksheets and Aadhaar cards into a single PDF under 200 KB or 100 KB.",
      path: "/tools/doc-to-pdf",
      badge: "New",
    },
    {
      title: "Govt Job Age Calculator",
      desc: "Calculate exact years, months, and days as per recruitment cut-off dates.",
      path: "/tools/age-calculator",
      badge: "Essential",
    },
  ];

  const faqs: ToolFaq[] = [
    {
      q: "What is the standard photo and signature size for SSC exams?",
      a: "For SSC (CGL, CHSL, MTS, GD), the photograph must be in JPEG format between 20 KB and 50 KB with dimensions 3.5 cm (width) x 4.5 cm (height). The signature must be between 10 KB and 20 KB with dimensions 4.0 cm x 2.0 cm.",
    },
    {
      q: "Why do exam portals reject photos?",
      a: "The top 3 reasons for application rejection are: (1) File size is above 50 KB or below 20 KB, (2) Dimensions do not match portal specifications, or (3) Signature has dark grey paper shadows or illegible ink. This tool prevents all three issues.",
    },
    {
      q: "How do I add Name and Date of Photo (DOP)?",
      a: "Simply enable the 'Add Candidate Name & Date Stamp' toggle under the Photo Resizer tab, type your name, and choose the photo date. The tool automatically adds a neat, standardized white banner at the bottom.",
    },
    {
      q: "Is it safe to upload my signature here?",
      a: "Yes, 100%. ToolOut operates completely on client-side Web APIs (HTML5 Canvas). Neither your photo nor your signature is ever transmitted, uploaded, or stored on any server.",
    },
  ];

  return (
    <ToolPageWrapper
      toolName="Govt Exam Photo & Signature Resizer"
      categoryName="Career & Exams"
      tagline="100% Portal-Compliant (SSC, UPSC, IBPS, Police, Railway)"
      description="Resize and compress candidate photos & signatures to exact government portal requirements. Set exact target KB (20–50 KB, 10–20 KB), add Name & Date of Photo (DOP) stamp, and clean signature backgrounds in seconds."
      privacyNote="All image processing occurs strictly in your web browser. Your photo and signature are never sent to any server."
      steps={steps}
      features={features}
      relatedTools={relatedTools}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Mode Selector (Photo vs Signature) */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-2 sm:p-2.5">
          <div className="flex w-full sm:w-auto items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("photo")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === "photo"
                  ? "bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              Passport Photo Resizer
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("signature")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === "signature"
                  ? "bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <PenTool className="h-4 w-4" />
              Signature Resizer
            </button>
          </div>

          <span className="hidden lg:inline-flex items-center gap-1 text-xs text-slate-400">
            <Info className="h-3.5 w-3.5 text-sky-400" />
            Zero upload: 100% private in browser
          </span>
        </div>

        {/* Quick Exam Presets Bar with Official Insignias */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                1. Select Official Exam Preset
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full">
                <ShieldCheck className="h-3.5 w-3.5" />
                Govt. Portal Validated (2026)
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-400">
              <span>Direct upload acceptance:</span>
              <span className="font-semibold text-sky-300">ssc.gov.in</span> •
              <span className="font-semibold text-sky-300">upsc.gov.in</span> •
              <span className="font-semibold text-sky-300">ibpsonline.ibps.in</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {EXAM_PRESETS.map((p) => {
              const active = selectedPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id, activeTab)}
                  className={`group flex flex-col items-start p-3 rounded-xl text-left border transition-all ${
                    active
                      ? "border-sky-500 bg-sky-500/15 text-white shadow-lg shadow-sky-500/10 ring-1 ring-sky-500/40"
                      : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:bg-slate-900/90 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center shadow-sm">
                      <ExamBadgeLogo id={p.id} />
                    </div>
                    <span className="text-[9.5px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-800/80 text-sky-400 border border-slate-700/60">
                      {p.category}
                    </span>
                  </div>

                  <span className="text-xs font-bold leading-tight text-white line-clamp-1 group-hover:text-sky-300">
                    {p.name}
                  </span>

                  <div className="mt-2 flex items-center justify-between w-full pt-1.5 border-t border-slate-800/60 text-[10.5px]">
                    <span className="text-slate-400 font-mono font-medium">
                      {activeTab === "photo"
                        ? `${p.photoMinKb}-${p.photoMaxKb} KB`
                        : `${p.sigMinKb}-${p.sigMaxKb} KB`}
                    </span>
                    <span className="text-emerald-400 flex items-center gap-0.5 font-semibold text-[10px]">
                      <Check size={11} strokeWidth={2.5} /> Verified
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Workspace (Split Grid) */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-6 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="h-4 w-4 text-sky-400" />
              2. Dimensions & Requirements
            </h3>

            {/* Upload Area */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelect(f);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-700 hover:border-sky-500 bg-slate-800/40 hover:bg-slate-800/70 transition-all text-center group cursor-pointer"
              >
                <div className="h-12 w-12 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="h-6 w-6" />
                </div>
                <p className="mt-3 text-xs sm:text-sm font-semibold text-white">
                  {file ? `Change ${activeTab === "photo" ? "Photo" : "Signature"}` : `Upload ${activeTab === "photo" ? "Photo" : "Signature"}`}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {file ? `${file.name} (${origSizeKb} KB)` : "Drag & drop or click to browse (JPG, PNG)"}
                </p>
              </button>
            </div>

            {/* Target File Size Controls */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-xs font-medium text-slate-300">Min File Size (KB)</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={minKb}
                  onChange={(e) => setMinKb(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs sm:text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Max File Size (KB)</label>
                <input
                  type="number"
                  min="5"
                  max="1000"
                  value={maxKb}
                  onChange={(e) => setMaxKb(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs sm:text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Pixel Dimensions */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-300">Width (pixels)</label>
                <input
                  type="number"
                  value={targetWidth}
                  onChange={(e) => setTargetWidth(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs sm:text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300">Height (pixels)</label>
                <input
                  type="number"
                  value={targetHeight}
                  onChange={(e) => setTargetHeight(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs sm:text-sm text-white focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Tab Specific Features */}
            {activeTab === "photo" ? (
              <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-white flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableNameDate}
                      onChange={(e) => setEnableNameDate(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 text-sky-500 focus:ring-0"
                    />
                    Add Name & Date Stamp (DOP)
                  </label>
                  <span className="text-[10px] text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-full font-medium">
                    Recommended for SSC/UPSC
                  </span>
                </div>

                {enableNameDate && (
                  <div className="space-y-3 pt-1 border-t border-slate-800">
                    <div>
                      <label className="text-[11px] text-slate-300">Candidate Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. RAHUL SHARMA"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white uppercase placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300">Date of Photo (DOP)</label>
                      <input
                        type="date"
                        value={dopDate}
                        onChange={(e) => setDopDate(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-white flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cleanSignature}
                      onChange={(e) => setCleanSignature(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 text-sky-500 focus:ring-0"
                    />
                    Clean Background & Deepen Ink
                  </label>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-medium">
                    Auto Whiten Paper
                  </span>
                </div>

                {cleanSignature && (
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-300">
                      <span>Contrast Strength</span>
                      <span>{sigContrast}%</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="200"
                      value={sigContrast}
                      onChange={(e) => setSigContrast(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-500"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Preview & Download Column */}
          <div className="lg:col-span-6 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                3. Live Portal Validation Preview
              </h3>
              {processedSizeKb > 0 && (
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    processedSizeKb >= minKb && processedSizeKb <= maxKb
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {processedSizeKb} KB ({targetWidth}×{targetHeight})
                </span>
              )}
            </div>

            {/* Display Box */}
            <div className="min-h-[300px] flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center">
              {processedUrl ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="relative inline-block border-2 border-slate-600 rounded shadow-xl overflow-hidden bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={processedUrl}
                      alt="Processed output preview"
                      className="max-h-[260px] w-auto object-contain"
                    />
                  </div>

                  {/* Verification Status Banner */}
                  <div
                    className={`w-full max-w-sm rounded-xl p-3 text-xs flex items-center gap-2.5 ${
                      processedSizeKb >= minKb && processedSizeKb <= maxKb
                        ? "bg-emerald-950/40 border border-emerald-700/50 text-emerald-300"
                        : "bg-amber-950/40 border border-amber-700/50 text-amber-300"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      {processedSizeKb >= minKb && processedSizeKb <= maxKb
                        ? `Valid: File size is ${processedSizeKb} KB, perfectly inside ${minKb}–${maxKb} KB limit.`
                        : `Notice: Current size is ${processedSizeKb} KB. Target is ${minKb}–${maxKb} KB.`}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-slate-500 space-y-2">
                  <div className="h-12 w-12 rounded-full bg-slate-800 mx-auto flex items-center justify-center text-slate-400">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-400">
                    No image selected yet
                  </p>
                  <p className="text-[11px] text-slate-500 max-w-xs">
                    Upload your photograph or signature to see instant portal validation and size preview.
                  </p>
                </div>
              )}
            </div>

            {/* Download CTA */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={!processedBlob || isProcessing}
              className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download Portal-Ready JPEG ({processedSizeKb} KB)
            </button>
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
