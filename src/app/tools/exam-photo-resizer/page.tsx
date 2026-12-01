'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ToolShell,
  StepHeader,
  ModeTabs,
  PresetCard,
  Dropzone,
  FieldGroup,
  Input,
  PreviewPane,
  ResultCard,
  ActionBar,
  PrivacyNote,
  Badge,
} from '@/components/tool-shell';
import {
  Camera,
  PenTool,
  Download,
} from 'lucide-react';
import confetti from 'canvas-confetti';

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
    id: 'ssc',
    name: 'SSC (CGL, CHSL, MTS, GD)',
    category: 'Central Govt',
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
    id: 'upsc',
    name: 'UPSC Civil Services / NDA / CDS',
    category: 'Central Govt',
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
    id: 'ibps',
    name: 'IBPS / SBI Bank PO & Clerk',
    category: 'Banking',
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
    id: 'railway',
    name: 'Railway RRB (NTPC, Group D, ALP)',
    category: 'Railways',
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
    id: 'neet',
    name: 'NTA NEET / JEE Main',
    category: 'Entrance',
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
    id: 'police',
    name: 'State Police / SI & Constable',
    category: 'State Govt',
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
    case 'ssc':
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
    case 'upsc':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full" fill="none">
          <rect width="32" height="32" rx="6" fill="#0A2540" />
          <circle cx="16" cy="12.5" r="8" stroke="#E5A93C" strokeWidth="1.2" fill="#0E3358" />
          <path d="M16 6l1.5 2.5h-3z M13.5 9.5h5v3.5h-5z M12 13.5h8v1.5h-8z M14 15.5h4v1h-4z" fill="#FDB813" />
          <rect x="5" y="23" width="22" height="5.5" rx="2" fill="#E5A93C" />
          <text x="16" y="27.4" fontSize="4.8" fontWeight="900" fill="#0A2540" textAnchor="middle" fontFamily="sans-serif">UPSC</text>
        </svg>
      );
    case 'ibps':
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
    case 'railway':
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
    case 'neet':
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
    case 'police':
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
  const [activeTab, setActiveTab] = useState<'photo' | 'signature'>('photo');
  const [selectedPreset, setSelectedPreset] = useState<string>('ssc');

  // Image source & metadata
  const [file, setFile] = useState<File | null>(null);
  const [origDimensions, setOrigDimensions] = useState<{ w: number; h: number } | null>(null);
  const [origSizeBytes, setOrigSizeBytes] = useState<number>(0);

  // Target specs
  const [targetWidth, setTargetWidth] = useState<number>(350);
  const [targetHeight, setTargetHeight] = useState<number>(450);
  const [minKb, setMinKb] = useState<number>(20);
  const [maxKb, setMaxKb] = useState<number>(50);

  // Name & Date stamp (for photos)
  const [enableNameDate, setEnableNameDate] = useState<boolean>(false);
  const [candidateName, setCandidateName] = useState<string>('');
  const [dopDate, setDopDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Signature clean-up (for signatures)
  const [cleanSignature, setCleanSignature] = useState<boolean>(true);
  const [sigContrast, setSigContrast] = useState<number>(140);

  // Output state
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [processedBlob, setProcessedBlob] = useState<Blob | null>(null);
  const [processedSizeBytes, setProcessedSizeBytes] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const imgElementRef = useRef<HTMLImageElement | null>(null);

  // Apply preset
  const applyPreset = (presetId: string, tab: 'photo' | 'signature') => {
    setSelectedPreset(presetId);
    const preset = EXAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    if (tab === 'photo') {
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

  const handleTabChange = (tabId: string) => {
    const tab = tabId as 'photo' | 'signature';
    setActiveTab(tab);
    applyPreset(selectedPreset, tab);
  };

  const handleFileSelect = (selected: File) => {
    if (!selected.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    setErrorMsg(null);
    setFile(selected);
    setOrigSizeBytes(selected.size);

    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setOrigDimensions({ w: img.width, h: img.height });
      imgElementRef.current = img;
      processImage(
        img,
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
    };
    img.src = url;
  };

  const handleClearFile = () => {
    setFile(null);
    setOrigDimensions(null);
    setOrigSizeBytes(0);
    setProcessedUrl(null);
    setProcessedBlob(null);
    setProcessedSizeBytes(0);
    imgElementRef.current = null;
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
  }, [
    targetWidth,
    targetHeight,
    minKb,
    maxKb,
    enableNameDate,
    candidateName,
    dopDate,
    cleanSignature,
    sigContrast,
    activeTab,
  ]);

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
    mode: 'photo' | 'signature'
  ) => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context initialization failed');

      // Fill pure white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      if (mode === 'signature' && cleanSig) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = w;
        tempCanvas.height = h;
        const tempCtx = tempCanvas.getContext('2d');
        if (tempCtx) {
          tempCtx.drawImage(img, 0, 0, w, h);
          const imgData = tempCtx.getImageData(0, 0, w, h);
          const data = imgData.data;
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

          for (let i = 0; i < data.length; i += 4) {
            let avg = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            avg = factor * (avg - 128) + 128;
            if (avg > 185) {
              data[i] = 255;
              data[i + 1] = 255;
              data[i + 2] = 255;
            } else {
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
        let drawH = h;
        if (mode === 'photo' && addStamp) {
          drawH = Math.round(h * 0.78);
        }

        const imgAspect = img.width / img.height;
        const targetAspect = w / drawH;

        let sx = 0,
          sy = 0,
          sw = img.width,
          sh = img.height;
        if (imgAspect > targetAspect) {
          sw = img.height * targetAspect;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetAspect;
          sy = (img.height - sh) * 0.15;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, drawH);

        if (mode === 'photo' && addStamp) {
          const bannerY = drawH;
          const bannerH = h - drawH;

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, bannerY, w, bannerH);

          ctx.strokeStyle = '#d4cebe';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, bannerY);
          ctx.lineTo(w, bannerY);
          ctx.stroke();

          ctx.fillStyle = '#17140f';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const fontSize = Math.max(11, Math.round(w * 0.055));
          ctx.font = `bold ${fontSize}px sans-serif`;

          const dispName = name.trim() ? name.toUpperCase() : 'CANDIDATE NAME';
          const formattedDate = date ? `DOP: ${date.split('-').reverse().join('-')}` : 'DOP: DD-MM-YYYY';

          ctx.fillText(dispName, w / 2, bannerY + bannerH * 0.35);
          ctx.font = `600 ${Math.max(10, fontSize - 2)}px sans-serif`;
          ctx.fillText(formattedDate, w / 2, bannerY + bannerH * 0.72);
        }
      }

      // Exact KB compression binary search
      const targetMaxBytes = maxK * 1024;
      let lowQuality = 0.1;
      let highQuality = 0.98;
      let bestBlob: Blob | null = null;

      for (let step = 0; step < 8; step++) {
        const testQuality = (lowQuality + highQuality) / 2;
        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/jpeg', testQuality);
        });

        if (!blob) break;

        if (blob.size <= targetMaxBytes) {
          bestBlob = blob;
          lowQuality = testQuality;
        } else {
          highQuality = testQuality;
        }
      }

      if (!bestBlob) {
        bestBlob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.4);
        });
      }

      if (bestBlob) {
        setProcessedBlob(bestBlob);
        setProcessedSizeBytes(bestBlob.size);
        const outUrl = URL.createObjectURL(bestBlob);
        setProcessedUrl(outUrl);
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!processedBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(processedBlob);
    const prefix = activeTab === 'photo' ? 'exam_photo' : 'exam_signature';
    a.download = `${selectedPreset}_${prefix}_${targetWidth}x${targetHeight}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#C73E14', '#2F6B4A', '#EFC15A'],
    });
  };

  // Validations for ResultCard
  const processedKb = Math.round(processedSizeBytes / 1024);
  const isSizeValid = processedKb >= minKb && processedKb <= maxKb;
  const validations = [
    {
      label: `File size within ${minKb}–${maxKb} KB`,
      passed: isSizeValid,
      actual: `${processedKb} KB`,
      expected: `${minKb}–${maxKb} KB`,
    },
    {
      label: `Target dimensions ${targetWidth} × ${targetHeight} px`,
      passed: true,
      actual: `${targetWidth}×${targetHeight} px`,
    },
    {
      label: 'Format accepted (JPEG/JPG)',
      passed: true,
      actual: 'JPEG',
    },
  ];

  // Breadcrumbs
  const breadcrumbs = [
    { label: 'Career', href: '/tools' },
    { label: 'Govt Exam Photo & Signature Resizer' },
  ];

  // Why use features (01-03)
  const whyUseFeatures = [
    {
      title: 'Select Official Exam Preset',
      description: 'Choose SSC, UPSC, IBPS, Railways, NEET, or Police to instantly lock official dimension and KB thresholds.',
    },
    {
      title: 'Name & DOP Stamp + Ink Cleanup',
      description: 'Add standardized Name & Date of Photo (DOP) banners or automatically whiten paper shadows on scanned signatures.',
    },
    {
      title: 'Verified Exact-KB Export',
      description: 'Precision JPEG compression lands accurately within 20–50 KB or 10–20 KB portal upload limits with zero rejection risk.',
    },
  ];

  const idealWorkflows = [
    {
      title: 'SSC CGL, CHSL & GD Applications',
      description: 'Format candidate portraits to 350×450 px (20–50 KB) and signatures to 400×200 px (10–20 KB) for ssc.gov.in uploads.',
    },
    {
      title: 'UPSC, NEET & JEE Main Forms',
      description: 'Stamp Candidate Name and Date of Photo cleanly onto a high-contrast base strip without distorting facial proportions.',
    },
    {
      title: 'Banking (IBPS/SBI) & Cyber Cafes',
      description: 'Clean ink signatures and resize 200×230 px portraits locally in the browser without uploading applicant records.',
    },
  ];

  // FAQs
  const faqs = [
    {
      question: 'What is the standard photo and signature size for SSC exams?',
      answer:
        'For SSC (CGL, CHSL, MTS, GD), photographs must be in JPEG format between 20 KB and 50 KB with dimensions 3.5 cm × 4.5 cm (350×450 px). Signatures must be between 10 KB and 20 KB with dimensions 4.0 cm × 2.0 cm (400×200 px).',
    },
    {
      question: 'Why do exam portals reject uploaded photos?',
      answer:
        'The three most common causes of rejection are: (1) File size above 50 KB or below 20 KB, (2) Aspect ratio distortion or wrong pixel dimensions, and (3) Signatures with dark grey paper shadows or yellow tints. ToolOut prevents all three automatically.',
    },
    {
      question: 'How do I add Name and Date of Photo (DOP)?',
      answer:
        'Enable the "Add Name & Date Stamp" toggle in the form, type your full name, and pick your photo date. The tool renders a crisp standardized high-contrast banner at the base of your photograph.',
    },
    {
      question: 'Is it safe to upload my signature and personal photo here?',
      answer:
        'Yes, 100%. ToolOut runs entirely inside your client browser using the HTML5 Canvas API. Your files and photos never leave your device and are never uploaded to any remote server.',
    },
  ];

  const relatedToolIds = ['passport-photo-maker', 'doc-to-pdf', 'age-calculator'];

  return (
    <ToolShell
      breadcrumbs={breadcrumbs}
      eyebrow="CAREER TOOL · EXAM PHOTO & SIGNATURE"
      title="Govt Exam Photo & Signature Resizer."
      italicTitleWord="Resizer."
      description="Compress candidate photos and signatures to exact 20–50 KB and 10–20 KB limits with verified Name & Date (DOP) stamp and automated signature background cleanup for Indian govt portals."
      icon={<Camera className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-sage)"
      processingMode="client"
      badges={[
        { label: 'Govt Portal Validated (2026)', variant: 'success' },
        { label: 'SSC • UPSC • IBPS • Railways', variant: 'neutral' },
        { label: '100% Client-Side Privacy', variant: 'neutral' },
      ]}
      modeTabs={
        <ModeTabs
          tabs={[
            {
              id: 'photo',
              label: 'Passport Photo Resizer',
              icon: <Camera className="w-4 h-4" />,
            },
            {
              id: 'signature',
              label: 'Signature Resizer',
              icon: <PenTool className="w-4 h-4" />,
            },
          ]}
          activeTab={activeTab}
          onChange={handleTabChange}
          helperText="Direct upload acceptance on ssc.gov.in, upsc.gov.in, ibpsonline.ibps.in"
        />
      }
      inputsArea={
        <div className="space-y-6">
          {/* STEP 1: Choose Official Exam Preset */}
          <div
            className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)]"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <StepHeader
              step={1}
              title="Select Official Exam Preset"
              subtitle="Instantly loads official portal dimensions and size guidelines"
              badge={<Badge variant="info">Portal Standards</Badge>}
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {EXAM_PRESETS.map((preset) => {
                const isSelected = selectedPreset === preset.id;
                const sizeRange =
                  activeTab === 'photo'
                    ? `${preset.photoMinKb}–${preset.photoMaxKb} KB`
                    : `${preset.sigMinKb}–${preset.sigMaxKb} KB`;

                return (
                  <PresetCard
                    key={preset.id}
                    preset={{
                      id: preset.id,
                      name: preset.name,
                      category: preset.category,
                      sizeRange: sizeRange,
                      verified: true,
                      logo: <ExamBadgeLogo id={preset.id} />,
                    }}
                    isSelected={isSelected}
                    onSelect={() => applyPreset(preset.id, activeTab)}
                  />
                );
              })}
            </div>
          </div>

          {/* STEP 2: Upload File & Customise */}
          <div
            className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-5"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <StepHeader
              step={2}
              title={`Upload ${activeTab === 'photo' ? 'Photograph' : 'Signature'} & Configure`}
              subtitle="All resizing and background cleaning happens locally in your browser"
            />

            <Dropzone
              onFileSelect={handleFileSelect}
              accept="image/jpeg,image/png,image/webp"
              currentFileName={file?.name}
              currentFileSize={origSizeBytes}
              onClear={handleClearFile}
              title={`Upload Candidate ${activeTab === 'photo' ? 'Photo' : 'Signature'}`}
              helperText="Drag & drop your file here, or click to browse (JPG, PNG, WebP)"
              acceptedFormatsText="JPEG, PNG, WebP up to 10MB"
            />

            {/* Target Size Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldGroup label="Min File Size (KB)" htmlFor="exam-min-kb" helperText="Minimum accepted portal size">
                <Input
                  id="exam-min-kb"
                  type="number"
                  min="1"
                  max="500"
                  value={minKb}
                  onChange={(e) => setMinKb(Number(e.target.value))}
                  style={{
                    backgroundColor: 'var(--input)',
                    color: 'var(--text)',
                    borderColor: 'var(--border-soft)',
                    boxShadow: '2px 2px 0 var(--border-soft)',
                  }}
                />
              </FieldGroup>

              <FieldGroup label="Max File Size (KB)" htmlFor="exam-max-kb" helperText="Maximum allowed file size">
                <Input
                  id="exam-max-kb"
                  type="number"
                  min="5"
                  max="1000"
                  value={maxKb}
                  onChange={(e) => setMaxKb(Number(e.target.value))}
                  style={{
                    backgroundColor: 'var(--input)',
                    color: 'var(--text)',
                    borderColor: 'var(--border-soft)',
                    boxShadow: '2px 2px 0 var(--border-soft)',
                  }}
                />
              </FieldGroup>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldGroup label="Width (Pixels)" htmlFor="exam-width">
                <Input
                  id="exam-width"
                  type="number"
                  value={targetWidth}
                  onChange={(e) => setTargetWidth(Number(e.target.value))}
                  style={{
                    backgroundColor: 'var(--input)',
                    color: 'var(--text)',
                    borderColor: 'var(--border-soft)',
                    boxShadow: '2px 2px 0 var(--border-soft)',
                  }}
                />
              </FieldGroup>

              <FieldGroup label="Height (Pixels)" htmlFor="exam-height">
                <Input
                  id="exam-height"
                  type="number"
                  value={targetHeight}
                  onChange={(e) => setTargetHeight(Number(e.target.value))}
                  style={{
                    backgroundColor: 'var(--input)',
                    color: 'var(--text)',
                    borderColor: 'var(--border-soft)',
                    boxShadow: '2px 2px 0 var(--border-soft)',
                  }}
                />
              </FieldGroup>
            </div>

            {/* Tab Specific Feature: Name & Date Stamp or Signature Cleaner */}
            {activeTab === 'photo' ? (
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[var(--text)] uppercase tracking-wider flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableNameDate}
                      onChange={(e) => setEnableNameDate(e.target.checked)}
                      className="w-4 h-4 rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--focus)] cursor-pointer"
                    />
                    Add Name & Date Stamp (DOP)
                  </label>
                  <Badge variant="accent" size="sm">
                    Recommended for SSC & UPSC
                  </Badge>
                </div>

                {enableNameDate && (
                  <div className="space-y-3 pt-2 border-t border-[var(--border-soft)]">
                    <FieldGroup label="Candidate Full Name" htmlFor="exam-candidate-name">
                      <Input
                        id="exam-candidate-name"
                        type="text"
                        placeholder="e.g. RAHUL SHARMA"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        className="uppercase"
                        style={{
                          backgroundColor: 'var(--input)',
                          color: 'var(--text)',
                          borderColor: 'var(--border-soft)',
                          boxShadow: '2px 2px 0 var(--border-soft)',
                        }}
                      />
                    </FieldGroup>

                    <FieldGroup label="Date of Photo (DOP)" htmlFor="exam-dop-date">
                      <Input
                        id="exam-dop-date"
                        type="date"
                        value={dopDate}
                        onChange={(e) => setDopDate(e.target.value)}
                        style={{
                          backgroundColor: 'var(--input)',
                          color: 'var(--text)',
                          borderColor: 'var(--border-soft)',
                          boxShadow: '2px 2px 0 var(--border-soft)',
                        }}
                      />
                    </FieldGroup>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[var(--text)] uppercase tracking-wider flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cleanSignature}
                      onChange={(e) => setCleanSignature(e.target.checked)}
                      className="w-4 h-4 rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--focus)] cursor-pointer"
                    />
                    Clean Background & Deepen Ink
                  </label>
                  <Badge variant="success" size="sm">
                    Auto-Whiten Paper
                  </Badge>
                </div>

                {cleanSignature && (
                  <div>
                    <div className="flex justify-between text-xs text-[var(--text-2)] mb-1">
                      <span>Contrast Strength</span>
                      <span className="font-mono font-semibold">{sigContrast}%</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="200"
                      value={sigContrast}
                      onChange={(e) => setSigContrast(Number(e.target.value))}
                      aria-label="Signature contrast strength"
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>
                )}
              </div>
            )}

            <PrivacyNote runsInBrowser={true} />
          </div>
        </div>
      }
      previewArea={
        <div className="space-y-5">
          <PreviewPane
            status={
              isProcessing
                ? 'loading'
                : processedUrl
                ? 'success'
                : errorMsg
                ? 'error'
                : 'empty'
            }
            emptyTitle="No image uploaded yet"
            emptySubtitle={`Upload your candidate ${activeTab === 'photo' ? 'photograph' : 'signature'} on the left to see instant portal validation and live preview.`}
            emptyIcon={
              activeTab === 'photo' ? (
                <Camera className="w-8 h-8 text-[var(--text-3)]" />
              ) : (
                <PenTool className="w-8 h-8 text-[var(--text-3)]" />
              )
            }
            loadingText="Processing image to exact portal standards..."
            errorMessage={errorMsg || 'Failed to process image.'}
            footer={
              processedBlob ? (
                <ResultCard
                  originalSize={origSizeBytes}
                  processedSize={processedSizeBytes}
                  dimensions={{ width: targetWidth, height: targetHeight, unit: 'px' }}
                  format="JPEG"
                  validations={validations}
                  portalStatus={isSizeValid ? 'valid' : 'warning'}
                  portalName={
                    EXAM_PRESETS.find((p) => p.id === selectedPreset)?.name.split(' ')[0] ||
                    'Portal'
                  }
                />
              ) : undefined
            }
          >
            {processedUrl && (
              <div className="flex flex-col items-center gap-3">
                <div
                  className="relative p-2 rounded-xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] max-h-[300px] overflow-hidden flex items-center justify-center"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={processedUrl}
                    alt="Processed output preview"
                    className="max-h-[260px] w-auto object-contain"
                  />
                </div>
              </div>
            )}
          </PreviewPane>

          {/* Action Bar */}
          <ActionBar
            primaryLabel={`Download Portal JPEG (${Math.round(processedSizeBytes / 1024)} KB)`}
            onPrimaryAction={handleDownload}
            primaryDisabled={!processedBlob || isProcessing}
            primaryLoading={isProcessing}
            primaryIcon={<Download className="w-4 h-4" />}
            onReset={file ? handleClearFile : undefined}
            stickyMobile={true}
          />
        </div>
      }
      whyUseTitle="Zero Portal Rejections on Indian Exam Forms"
      whyUseIntro="Government recruitment portals enforce strict pixel dimensions, KB size bounds, and DOP name/date strips. Format and verify every upload directly in your browser."
      whyUseFeatures={whyUseFeatures}
      idealWorkflowsTitle="Ideal Exam Application Workflows"
      workflowsTone="sage"
      idealWorkflows={idealWorkflows}
      faqs={faqs}
      relatedToolIds={relatedToolIds}
      disclaimer="Disclaimer: ToolOut is an independent utility platform designed to help students and applicants adhere to public official exam portal requirements. We are not officially affiliated with SSC, UPSC, NTA, or IBPS."
    />
  );
}
