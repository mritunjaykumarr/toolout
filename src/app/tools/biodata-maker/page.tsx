"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  Upload, Download, Printer, Heart, Briefcase, Sparkles,
  User, Home, GraduationCap, Phone, Camera, CheckCircle2,
  Share2, FileText, Image as ImageIcon, Eye
} from "lucide-react";
import confetti from "canvas-confetti";
import ToolPageWrapper, { type ToolStep, type ToolFeature, type ToolFaq, type RelatedTool } from "@/components/ToolPageWrapper";

type BiodataType = "marriage" | "job";
type ThemeId = "vedic" | "islamic" | "modern" | "executive";

export default function BiodataMakerPage() {
  const [biodataType, setBiodataType] = useState<BiodataType>("marriage");
  const [theme, setTheme] = useState<ThemeId>("vedic");

  // Form State
  const [fullName, setFullName] = useState<string>("Rohit Sharma");
  const [dob, setDob] = useState<string>("1997-08-15");
  const [tob, setTob] = useState<string>("10:30 AM");
  const [pob, setPob] = useState<string>("Patna, Bihar");
  const [height, setHeight] = useState<string>("5 ft 9 in (175 cm)");
  const [complexion, setComplexion] = useState<string>("Fair");
  const [bloodGroup, setBloodGroup] = useState<string>("B+");

  // Religion & Family (Marriage)
  const [religion, setReligion] = useState<string>("Hindu");
  const [caste, setCaste] = useState<string>("Brahmin / Shandilya");
  const [gotra, setGotra] = useState<string>("Shandilya");
  const [manglik, setManglik] = useState<string>("No (Non-Manglik)");
  const [fatherName, setFatherName] = useState<string>("Shri Ramakant Sharma (Retired Govt Officer)");
  const [motherName, setMotherName] = useState<string>("Smt. Sunita Sharma (Homemaker)");
  const [siblings, setSiblings] = useState<string>("1 Elder Brother (Married), 1 Younger Sister");

  // Education & Career
  const [education, setEducation] = useState<string>("B.Tech in Computer Science (NIT Patna)");
  const [occupation, setOccupation] = useState<string>("Senior Software Engineer at MNC");
  const [income, setIncome] = useState<string>("₹ 18,00,000 Per Annum");

  // Job specific
  const [jobObjective, setJobObjective] = useState<string>("Dedicated, hard-working professional seeking a responsible role to utilize my skills and contribute to organizational growth.");
  const [experience, setExperience] = useState<string>("3+ Years of relevant hands-on industry experience.");
  const [skills, setSkills] = useState<string>("Computer Operations, MS Office, Team Leadership, Problem Solving");

  // Contact
  const [phone, setPhone] = useState<string>("+91 98765 43210");
  const [email, setEmail] = useState<string>("rohit.sharma@example.com");
  const [address, setAddress] = useState<string>("Sector 4, Bokaro / Patna, India");

  // Photo
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const printContainerRef = useRef<HTMLDivElement | null>(null);

  const handlePhotoUpload = (f: File) => {
    if (!f.type.startsWith("image/")) return;
    const url = URL.createObjectURL(f);
    setPhotoUrl(url);
  };

  const handlePrint = () => {
    const originalTitle = document.title;
    const cleanName = fullName.trim().replace(/[^a-zA-Z0-9]/g, "_") || "Candidate";
    document.title = `${cleanName}_Biodata`;
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 1500);
    }, 100);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
    });
  };

  const steps: ToolStep[] = [
    {
      step: 1,
      title: "Choose Purpose & Theme",
      desc: "Select Marriage (Shaadi/Rishta) or Job Biodata, and pick from Vedic, Islamic, or Modern styles.",
    },
    {
      step: 2,
      title: "Fill in Details & Photo",
      desc: "Enter personal, education, family, and contact details with optional photo upload.",
    },
    {
      step: 3,
      title: "Print or Export 1-Page PDF",
      desc: "Save directly as an A4 PDF or print for physical distribution and WhatsApp sharing.",
    },
  ];

  const features: ToolFeature[] = [
    {
      icon: Heart,
      title: "Auspicious Cultural Themes",
      desc: "Choose from traditional Vedic designs with Ganesh/Swastik headers, Royal Islamic themes with Bismillah, or sleek modern styles.",
    },
    {
      icon: Printer,
      title: "Perfect 1-Page A4 Print Layout",
      desc: "Engineered specifically to fit on a single A4 sheet without awkward page breaks or awkward margins.",
    },
    {
      icon: Camera,
      title: "Framed Photo Integration",
      desc: "Add a clean, bordered portrait photo that renders in high clarity in both digital PDFs and physical prints.",
    },
    {
      icon: Briefcase,
      title: "Job & Matrimonial Dual Modes",
      desc: "Easily toggle between entry-level job resume formats and family marriage profiles.",
    },
  ];

  const relatedTools: RelatedTool[] = [
    {
      title: "Passport Photo Grid Sheet",
      desc: "Make 8 passport photos on 4x6 photo paper with scissor cut lines.",
      path: "/tools/passport-photo-maker",
      badge: "Popular",
    },
    {
      title: "Govt Exam Photo Resizer",
      desc: "Resize photos & signatures to exact 20-50 KB for SSC, UPSC & police forms.",
      path: "/tools/exam-photo-resizer",
      badge: "Trending",
    },
    {
      title: "Document to 100/200KB PDF",
      desc: "Merge Aadhaar card and certificates into a single lightweight PDF.",
      path: "/tools/doc-to-pdf",
      badge: "New",
    },
  ];

  const faqs: ToolFaq[] = [
    {
      q: "What is included in a traditional Indian marriage biodata?",
      a: "A standard marriage biodata typically includes: (1) Personal Details (DOB, Height, Complexion), (2) Astrology/Birth details (Time/Place of birth, Gotra, Rashi, Manglik status), (3) Education and Employment details, (4) Family Background (Parents' occupations and siblings), and (5) Contact information.",
    },
    {
      q: "Can I save the biodata as a PDF?",
      a: "Yes! Simply click 'Print / Save as A4 PDF' and select 'Save as PDF' in the print dialog. The document is pre-styled to fit strictly on one single A4 page.",
    },
    {
      q: "Is my personal biodata information safe?",
      a: "Yes, 100%. ToolOut does not store, log, or send your biodata or photos to any database. Everything stays inside your web browser.",
    },
  ];

  return (
    <ToolPageWrapper
      toolName="Matrimonial & Job Biodata Maker"
      categoryName="Career & Personal"
      tagline="Instant 1-Page Printable PDF & WhatsApp Ready Format"
      description="Create respectful, well-formatted marriage (matrimonial/shaadi) biodatas and entry-level job biodatas in minutes. Traditional Vedic, Islamic, and modern themes with photo upload and 1-click A4 PDF export."
      privacyNote="All biodata text and uploaded photos remain 100% private in your browser with zero server logging."
      steps={steps}
      features={features}
      relatedTools={relatedTools}
      faqs={faqs}
    >
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm 10mm;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            height: auto !important;
            min-height: auto !important;
          }
          header, footer, nav, aside, button, .site-header, .site-footer, .no-print {
            display: none !important;
          }
          main, .tool-screen, .tool-workspace, .tool-workspace__content, .biodata-preview-col {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          #biodata-sheet {
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 auto !important;
            padding: 8mm 10mm !important;
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #biodata-sheet * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="space-y-6">
        {/* Top Type & Theme Selector */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBiodataType("marriage")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                biodataType === "marriage"
                  ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Heart className="h-4 w-4" />
              Marriage / Matrimonial Biodata
            </button>
            <button
              type="button"
              onClick={() => setBiodataType("job")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                biodataType === "job"
                  ? "bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Job / Employment Biodata
            </button>
          </div>

          {/* Theme choices */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 mr-1 hidden sm:inline">Theme:</span>
            <button
              type="button"
              onClick={() => setTheme("vedic")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                theme === "vedic"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Vedic Saffron
            </button>
            <button
              type="button"
              onClick={() => setTheme("islamic")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                theme === "islamic"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Royal Islamic
            </button>
            <button
              type="button"
              onClick={() => setTheme("modern")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                theme === "modern"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Rose Gold
            </button>
            <button
              type="button"
              onClick={() => setTheme("executive")}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                theme === "executive"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/50"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Executive Slate
            </button>
          </div>
        </div>

        {/* Main Grid: Form Left, Preview Right */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Form Controls (Left 6 Cols) */}
          <div className="no-print lg:col-span-6 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6 max-h-[850px] overflow-y-auto">
            {/* Photo upload section */}
            <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-4">
              <label className="text-xs font-semibold text-white flex items-center gap-2">
                <Camera className="h-4 w-4 text-sky-400" />
                Candidate Photograph (Optional)
              </label>
              <div className="mt-3 flex items-center gap-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handlePhotoUpload(f);
                  }}
                />
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoUrl}
                    alt="Uploaded candidate portrait"
                    className="h-16 w-16 rounded-xl object-cover border-2 border-sky-500 shadow"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-xl bg-slate-800 border border-dashed border-slate-700 flex items-center justify-center text-slate-500">
                    <User className="h-6 w-6" />
                  </div>
                )}
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold border border-sky-500/30 cursor-pointer"
                  >
                    {photoUrl ? "Change Photo" : "Upload Photo"}
                  </button>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(null)}
                      className="block text-[11px] text-slate-400 hover:text-rose-400"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Details */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> 1. Personal Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-300">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Time of Birth (TOB)</label>
                  <input
                    type="text"
                    placeholder="e.g. 10:30 AM"
                    value={tob}
                    onChange={(e) => setTob(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Place of Birth (POB)</label>
                  <input
                    type="text"
                    placeholder="City, State"
                    value={pob}
                    onChange={(e) => setPob(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Height</label>
                  <input
                    type="text"
                    placeholder="e.g. 5 ft 8 in"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Complexion / Blood Group</label>
                  <input
                    type="text"
                    placeholder="e.g. Fair, B+"
                    value={`${complexion}, ${bloodGroup}`}
                    onChange={(e) => {
                      const parts = e.target.value.split(",");
                      setComplexion(parts[0]?.trim() || "");
                      if (parts[1]) setBloodGroup(parts[1]?.trim() || "");
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Religious & Astrology Details (Only Marriage) */}
            {biodataType === "marriage" && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <h4 className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> 2. Religious & Astrological Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-300">Religion</label>
                    <input
                      type="text"
                      value={religion}
                      onChange={(e) => setReligion(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Caste / Sub-Caste</label>
                    <input
                      type="text"
                      value={caste}
                      onChange={(e) => setCaste(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Gotra</label>
                    <input
                      type="text"
                      value={gotra}
                      onChange={(e) => setGotra(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Manglik Status</label>
                    <input
                      type="text"
                      value={manglik}
                      onChange={(e) => setManglik(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Education & Career */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5" /> 3. Education & Profession
              </h4>
              <div className="space-y-3">
                <div>
                  <label className="text-[11px] text-slate-300">Highest Education / Degree</label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Occupation / Job Title</label>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Annual Income / Package</label>
                  <input
                    type="text"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Family Details (Marriage) */}
            {biodataType === "marriage" ? (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Home className="h-3.5 w-3.5" /> 4. Family Details
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] text-slate-300">Father&apos;s Name & Profession</label>
                    <input
                      type="text"
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Mother&apos;s Name & Profession</label>
                    <input
                      type="text"
                      value={motherName}
                      onChange={(e) => setMotherName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Brothers & Sisters</label>
                    <input
                      type="text"
                      value={siblings}
                      onChange={(e) => setSiblings(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5" /> 4. Career Details & Objective
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] text-slate-300">Career Objective</label>
                    <textarea
                      rows={2}
                      value={jobObjective}
                      onChange={(e) => setJobObjective(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Work Experience</label>
                    <input
                      type="text"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300">Key Skills</label>
                    <input
                      type="text"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contact Details */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <h4 className="text-xs font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> 5. Contact Information
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-300">Phone / WhatsApp</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-300">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-300">Residential Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live A4 Document Preview (Right 6 Cols) */}
          <div className="lg:col-span-6 space-y-4 biodata-preview-col">
            <div className="flex items-center justify-between no-print">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" />
                Live 1-Page A4 Sheet Preview
              </h3>
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-400 text-white flex items-center gap-1.5 shadow-lg shadow-rose-500/20 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print / Save A4 PDF
              </button>
            </div>

            {/* A4 Paper Card Representation */}
            <div
              ref={printContainerRef}
              id="biodata-sheet"
              className={`rounded-2xl p-6 sm:p-8 text-slate-900 shadow-2xl transition-all border ${
                theme === "vedic"
                  ? "bg-[#fffaf0] border-amber-300 ring-4 ring-amber-100/50"
                  : theme === "islamic"
                  ? "bg-[#f4fbf7] border-emerald-300 ring-4 ring-emerald-100/50"
                  : theme === "modern"
                  ? "bg-[#fff5f5] border-rose-300 ring-4 ring-rose-100/50"
                  : "bg-white border-slate-300 ring-4 ring-slate-100/50"
              }`}
            >
              {/* Header Auspicious Title */}
              <div className="text-center pb-4 border-b border-dashed border-slate-300">
                {theme === "vedic" && biodataType === "marriage" && (
                  <p className="text-xs font-bold text-amber-800 tracking-widest uppercase">
                    || Shree Ganeshay Namah ||
                  </p>
                )}
                {theme === "islamic" && biodataType === "marriage" && (
                  <p className="text-xs font-bold text-emerald-800 tracking-widest uppercase">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ (In the Name of Allah)
                  </p>
                )}
                <h2
                  className={`mt-1 text-2xl font-serif font-black tracking-tight ${
                    theme === "vedic"
                      ? "text-amber-900"
                      : theme === "islamic"
                      ? "text-emerald-950"
                      : theme === "modern"
                      ? "text-rose-950"
                      : "text-slate-900"
                  }`}
                >
                  {biodataType === "marriage" ? "MATRIMONIAL BIODATA" : "CURRICULUM VITAE / BIODATA"}
                </h2>
              </div>

              {/* Photo & Main Info Top Banner */}
              <div className="mt-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900">{fullName}</h3>
                  <p className="text-xs text-slate-600 font-medium">{occupation}</p>
                  <p className="text-xs text-slate-600">{education}</p>
                  <div className="mt-2 text-[11px] text-slate-700 flex flex-wrap gap-2">
                    <span className="bg-slate-200/70 px-2 py-0.5 rounded font-mono">DOB: {dob}</span>
                    <span className="bg-slate-200/70 px-2 py-0.5 rounded">Height: {height}</span>
                  </div>
                </div>

                {photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoUrl}
                    alt={fullName}
                    className="h-28 w-24 object-cover rounded-lg border-2 border-slate-300 shadow-md shrink-0"
                  />
                )}
              </div>

              {/* Sections Table Layout */}
              <div className="mt-5 space-y-4 text-xs">
                {/* Personal Details Box */}
                <div>
                  <h4
                    className={`font-bold pb-1 mb-2 border-b uppercase text-[11px] tracking-wider ${
                      theme === "vedic"
                        ? "text-amber-900 border-amber-300"
                        : theme === "islamic"
                        ? "text-emerald-900 border-emerald-300"
                        : theme === "modern"
                        ? "text-rose-900 border-rose-300"
                        : "text-slate-900 border-slate-300"
                    }`}
                  >
                    Personal Details
                  </h4>
                  <div className="grid grid-cols-2 gap-y-1.5 text-slate-800">
                    <div><span className="font-semibold text-slate-600">Date of Birth:</span> {dob}</div>
                    <div><span className="font-semibold text-slate-600">Time of Birth:</span> {tob}</div>
                    <div><span className="font-semibold text-slate-600">Place of Birth:</span> {pob}</div>
                    <div><span className="font-semibold text-slate-600">Complexion:</span> {complexion}</div>
                    <div><span className="font-semibold text-slate-600">Blood Group:</span> {bloodGroup}</div>
                    <div><span className="font-semibold text-slate-600">Height:</span> {height}</div>
                  </div>
                </div>

                {/* Religious / Astrology (Marriage Only) */}
                {biodataType === "marriage" && (
                  <div>
                    <h4
                      className={`font-bold pb-1 mb-2 border-b uppercase text-[11px] tracking-wider ${
                        theme === "vedic"
                          ? "text-amber-900 border-amber-300"
                          : theme === "islamic"
                          ? "text-emerald-900 border-emerald-300"
                          : theme === "modern"
                          ? "text-rose-900 border-rose-300"
                          : "text-slate-900 border-slate-300"
                      }`}
                    >
                      Religious & Astrological Background
                    </h4>
                    <div className="grid grid-cols-2 gap-y-1.5 text-slate-800">
                      <div><span className="font-semibold text-slate-600">Religion:</span> {religion}</div>
                      <div><span className="font-semibold text-slate-600">Caste:</span> {caste}</div>
                      <div><span className="font-semibold text-slate-600">Gotra:</span> {gotra}</div>
                      <div><span className="font-semibold text-slate-600">Manglik:</span> {manglik}</div>
                    </div>
                  </div>
                )}

                {/* Education & Career */}
                <div>
                  <h4
                    className={`font-bold pb-1 mb-2 border-b uppercase text-[11px] tracking-wider ${
                      theme === "vedic"
                        ? "text-amber-900 border-amber-300"
                        : theme === "islamic"
                        ? "text-emerald-900 border-emerald-300"
                        : theme === "modern"
                        ? "text-rose-900 border-rose-300"
                        : "text-slate-900 border-slate-300"
                    }`}
                  >
                    Education & Profession
                  </h4>
                  <div className="space-y-1.5 text-slate-800">
                    <div><span className="font-semibold text-slate-600">Highest Education:</span> {education}</div>
                    <div><span className="font-semibold text-slate-600">Occupation:</span> {occupation}</div>
                    {income && <div><span className="font-semibold text-slate-600">Annual Income:</span> {income}</div>}
                  </div>
                </div>

                {/* Family / Career Objective */}
                {biodataType === "marriage" ? (
                  <div>
                    <h4
                      className={`font-bold pb-1 mb-2 border-b uppercase text-[11px] tracking-wider ${
                        theme === "vedic"
                          ? "text-amber-900 border-amber-300"
                          : theme === "islamic"
                          ? "text-emerald-900 border-emerald-300"
                          : theme === "modern"
                          ? "text-rose-900 border-rose-300"
                          : "text-slate-900 border-slate-300"
                      }`}
                    >
                      Family Background
                    </h4>
                    <div className="space-y-1.5 text-slate-800">
                      <div><span className="font-semibold text-slate-600">Father:</span> {fatherName}</div>
                      <div><span className="font-semibold text-slate-600">Mother:</span> {motherName}</div>
                      <div><span className="font-semibold text-slate-600">Siblings:</span> {siblings}</div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 className="font-bold pb-1 mb-2 border-b border-slate-300 uppercase text-[11px] tracking-wider text-slate-900">
                      Career Summary & Skills
                    </h4>
                    <div className="space-y-1.5 text-slate-800">
                      <div><span className="font-semibold text-slate-600">Objective:</span> {jobObjective}</div>
                      <div><span className="font-semibold text-slate-600">Experience:</span> {experience}</div>
                      <div><span className="font-semibold text-slate-600">Skills:</span> {skills}</div>
                    </div>
                  </div>
                )}

                {/* Contact Information */}
                <div>
                  <h4
                    className={`font-bold pb-1 mb-2 border-b uppercase text-[11px] tracking-wider ${
                      theme === "vedic"
                        ? "text-amber-900 border-amber-300"
                        : theme === "islamic"
                        ? "text-emerald-900 border-emerald-300"
                        : theme === "modern"
                        ? "text-rose-900 border-rose-300"
                        : "text-slate-900 border-slate-300"
                    }`}
                  >
                    Contact Details
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 text-slate-800">
                    <div><span className="font-semibold text-slate-600">Phone / WhatsApp:</span> {phone}</div>
                    <div><span className="font-semibold text-slate-600">Email:</span> {email}</div>
                    <div className="sm:col-span-2"><span className="font-semibold text-slate-600">Address:</span> {address}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Print / Share Banner */}
            <div className="no-print rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <span>Ready for physical printing on A4 sheet or sharing on WhatsApp.</span>
              <button
                type="button"
                onClick={handlePrint}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-xs bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                <Printer className="h-4 w-4" />
                Print / Save A4 PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolPageWrapper>
  );
}
