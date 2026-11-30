'use client';

import { useState, useRef } from 'react';
import {
  Printer,
  Heart,
  Briefcase,
  Sparkles,
  User,
  Home,
  GraduationCap,
  Phone,
  Camera,
  FileText,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ToolShell,
  ModeTabs,
  FieldGroup,
  Input,
  PrivacyNote,
} from '@/components/tool-shell';

type BiodataType = 'marriage' | 'job';
type ThemeId = 'vedic' | 'islamic' | 'modern' | 'executive';

const PAPER_THEMES: Record<
  ThemeId,
  {
    label: string;
    sheetBg: string;
    sheetBorder: string;
    accentText: string;
    sectionBorder: string;
    badgeBg: string;
  }
> = {
  vedic: {
    label: 'Vedic Saffron',
    sheetBg: '#FFFAF0',
    sheetBorder: '#D97706',
    accentText: '#78350F',
    sectionBorder: '#FCD34D',
    badgeBg: '#FEF3C7',
  },
  islamic: {
    label: 'Royal Islamic',
    sheetBg: '#F4FBF7',
    sheetBorder: '#2F6B4A',
    accentText: '#14532D',
    sectionBorder: '#86EFAC',
    badgeBg: '#DCFCE7',
  },
  modern: {
    label: 'Rose Gold',
    sheetBg: '#FFF5F5',
    sheetBorder: '#C73E14',
    accentText: '#7F1D1D',
    sectionBorder: '#FECACA',
    badgeBg: '#FEE2E2',
  },
  executive: {
    label: 'Executive Slate',
    sheetBg: '#FFFFFF',
    sheetBorder: '#17140F',
    accentText: '#17140F',
    sectionBorder: '#D1D5DB',
    badgeBg: '#F3F4F6',
  },
};

export default function BiodataMakerPage() {
  const [biodataType, setBiodataType] = useState<BiodataType>('marriage');
  const [theme, setTheme] = useState<ThemeId>('vedic');

  // Form State
  const [fullName, setFullName] = useState<string>('Rohit Sharma');
  const [dob, setDob] = useState<string>('1997-08-15');
  const [tob, setTob] = useState<string>('10:30 AM');
  const [pob, setPob] = useState<string>('Patna, Bihar');
  const [height, setHeight] = useState<string>('5 ft 9 in (175 cm)');
  const [complexion, setComplexion] = useState<string>('Fair');
  const [bloodGroup, setBloodGroup] = useState<string>('B+');

  // Religion & Family (Marriage)
  const [religion, setReligion] = useState<string>('Hindu');
  const [caste, setCaste] = useState<string>('Brahmin / Shandilya');
  const [gotra, setGotra] = useState<string>('Shandilya');
  const [manglik, setManglik] = useState<string>('No (Non-Manglik)');
  const [fatherName, setFatherName] = useState<string>('Shri Ramakant Sharma (Retired Govt Officer)');
  const [motherName, setMotherName] = useState<string>('Smt. Sunita Sharma (Homemaker)');
  const [siblings, setSiblings] = useState<string>('1 Elder Brother (Married), 1 Younger Sister');

  // Education & Career
  const [education, setEducation] = useState<string>('B.Tech in Computer Science (NIT Patna)');
  const [occupation, setOccupation] = useState<string>('Senior Software Engineer at MNC');
  const [income, setIncome] = useState<string>('₹ 18,00,000 Per Annum');

  // Job specific
  const [jobObjective, setJobObjective] = useState<string>(
    'Dedicated, hard-working professional seeking a responsible role to utilize my skills and contribute to organizational growth.'
  );
  const [experience, setExperience] = useState<string>('3+ Years of relevant hands-on industry experience.');
  const [skills, setSkills] = useState<string>(
    'Computer Operations, MS Office, Team Leadership, Problem Solving'
  );

  // Contact
  const [phone, setPhone] = useState<string>('+91 98765 43210');
  const [email, setEmail] = useState<string>('rohit.sharma@example.com');
  const [address, setAddress] = useState<string>('Sector 4, Bokaro / Patna, India');

  // Photo
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const printContainerRef = useRef<HTMLDivElement | null>(null);

  const handlePhotoUpload = (f: File) => {
    if (!f.type.startsWith('image/')) return;
    const url = URL.createObjectURL(f);
    setPhotoUrl(url);
  };

  const handlePrint = () => {
    const originalTitle = document.title;
    const cleanName = fullName.trim().replace(/[^a-zA-Z0-9]/g, '_') || 'Candidate';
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
      colors: ['#C73E14', '#2F6B4A', '#EFC15A'],
    });
  };

  const activePaper = PAPER_THEMES[theme];

  const inputStyle = {
    backgroundColor: 'var(--input)',
    color: 'var(--text)',
    borderColor: 'var(--border-soft)',
    boxShadow: '2px 2px 0 var(--border-soft)',
  };

  return (
    <>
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
          header, footer, nav, aside, button, .site-header, .site-footer, .editorial-footer, .workspace-nav-wrap, .no-print,
          .editorial-tool-shell > div > :not([aria-label="Tool workspace"]) {
            display: none !important;
          }
          main, .tool-screen, .editorial-tool-shell, .editorial-tool-shell > div,
          section[aria-label="Tool workspace"], .biodata-preview-col {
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

      <ToolShell
        breadcrumbs={[
          { label: 'Career', href: '/tools' },
          { label: 'Matrimonial & Job Biodata Maker' },
        ]}
        eyebrow="CAREER & PERSONAL · BIODATA STUDIO"
        title="Matrimonial & Job Biodata Maker."
        italicTitleWord="Biodata Maker."
        description="Create respectful marriage (matrimonial/shaadi) and entry-level job biodatas with photo upload, traditional or modern themes, and instant 1-page A4 PDF export."
        icon={<Heart className="w-7 h-7 text-[var(--text)]" />}
        iconBgColor="var(--art-blush)"
        processingMode="client"
        badges={[
          { label: 'Marriage & Job Modes', variant: 'accent' },
          { label: '1-Page A4 Print Layout', variant: 'success' },
        ]}
        modeTabs={
          <ModeTabs
            tabs={[
              {
                id: 'marriage',
                label: 'Marriage / Matrimonial Biodata',
                icon: <Heart className="w-4 h-4" />,
              },
              {
                id: 'job',
                label: 'Job / Employment Biodata',
                icon: <Briefcase className="w-4 h-4" />,
              },
            ]}
            activeTab={biodataType}
            onChange={(id) => setBiodataType(id as BiodataType)}
            helperText="Fits cleanly on one single A4 sheet for PDF & print"
          />
        }
        workspace={
          <div className="space-y-6">
            {/* Top Theme & Quick Export Bar */}
            <div
              className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[var(--text-2)] font-semibold mr-1">Document Theme:</span>
                {(Object.keys(PAPER_THEMES) as ThemeId[]).map((tid) => {
                  const isActive = theme === tid;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTheme(tid)}
                      aria-pressed={isActive}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                          : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)] hover:border-[var(--border)] hover:text-[var(--text)]'
                      }`}
                    >
                      {PAPER_THEMES[tid].label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="editorial-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / Save A4 PDF</span>
              </button>
            </div>

            {/* Main Grid: Form Left, Preview Right */}
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              {/* Form Controls (Left 6 Cols) */}
              <div
                className="no-print lg:col-span-6 space-y-5 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 max-h-[850px] overflow-y-auto min-w-0"
                style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
              >
                {/* Photo upload section */}
                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-4">
                  <span className="text-xs font-semibold text-[var(--text)] flex items-center gap-2">
                    <Camera className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Candidate Photograph (Optional)</span>
                  </span>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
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
                        className="h-16 w-16 rounded-xl object-cover border-[1.5px] border-[var(--border)]"
                        style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-xl bg-[var(--surface)] border border-dashed border-[var(--border-soft)] flex items-center justify-center text-[var(--text-3)]">
                        <User className="h-6 w-6" aria-hidden="true" />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="editorial-btn-secondary px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        {photoUrl ? 'Change Photo' : 'Upload Photo'}
                      </button>
                      {photoUrl && (
                        <button
                          type="button"
                          onClick={() => setPhotoUrl(null)}
                          className="theme-link block text-xs bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Personal Details */}
                <div className="space-y-3">
                  <h2 className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>1. Personal Information</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FieldGroup label="Full Name" htmlFor="bio-fullname">
                      <Input
                        id="bio-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Date of Birth" htmlFor="bio-dob">
                      <Input
                        id="bio-dob"
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Time of Birth (TOB)" htmlFor="bio-tob">
                      <Input
                        id="bio-tob"
                        type="text"
                        placeholder="e.g. 10:30 AM"
                        value={tob}
                        onChange={(e) => setTob(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Place of Birth (POB)" htmlFor="bio-pob">
                      <Input
                        id="bio-pob"
                        type="text"
                        placeholder="City, State"
                        value={pob}
                        onChange={(e) => setPob(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Height" htmlFor="bio-height">
                      <Input
                        id="bio-height"
                        type="text"
                        placeholder="e.g. 5 ft 8 in"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Complexion / Blood Group" htmlFor="bio-complexion">
                      <Input
                        id="bio-complexion"
                        type="text"
                        placeholder="e.g. Fair, B+"
                        value={`${complexion}, ${bloodGroup}`}
                        onChange={(e) => {
                          const parts = e.target.value.split(',');
                          setComplexion(parts[0]?.trim() || '');
                          if (parts[1] !== undefined) setBloodGroup(parts[1]?.trim() || '');
                        }}
                        style={inputStyle}
                      />
                    </FieldGroup>
                  </div>
                </div>

                {/* Religious & Astrology Details (Only Marriage) */}
                {biodataType === 'marriage' && (
                  <div className="space-y-3 pt-3 border-t border-[var(--border-soft)]">
                    <h2 className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>2. Religious &amp; Astrological Details</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FieldGroup label="Religion" htmlFor="bio-religion">
                        <Input
                          id="bio-religion"
                          type="text"
                          value={religion}
                          onChange={(e) => setReligion(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Caste / Sub-Caste" htmlFor="bio-caste">
                        <Input
                          id="bio-caste"
                          type="text"
                          value={caste}
                          onChange={(e) => setCaste(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Gotra" htmlFor="bio-gotra">
                        <Input
                          id="bio-gotra"
                          type="text"
                          value={gotra}
                          onChange={(e) => setGotra(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Manglik Status" htmlFor="bio-manglik">
                        <Input
                          id="bio-manglik"
                          type="text"
                          value={manglik}
                          onChange={(e) => setManglik(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                    </div>
                  </div>
                )}

                {/* Education & Career */}
                <div className="space-y-3 pt-3 border-t border-[var(--border-soft)]">
                  <h2 className="text-xs font-bold text-[var(--success)] uppercase tracking-wider flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3. Education &amp; Profession</span>
                  </h2>
                  <div className="space-y-3">
                    <FieldGroup label="Highest Education / Degree" htmlFor="bio-education">
                      <Input
                        id="bio-education"
                        type="text"
                        value={education}
                        onChange={(e) => setEducation(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Occupation / Job Title" htmlFor="bio-occupation">
                      <Input
                        id="bio-occupation"
                        type="text"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Annual Income / Package" htmlFor="bio-income">
                      <Input
                        id="bio-income"
                        type="text"
                        value={income}
                        onChange={(e) => setIncome(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                  </div>
                </div>

                {/* Family Details (Marriage) or Career Details (Job) */}
                {biodataType === 'marriage' ? (
                  <div className="space-y-3 pt-3 border-t border-[var(--border-soft)]">
                    <h2 className="text-xs font-bold text-[var(--warning)] uppercase tracking-wider flex items-center gap-1.5">
                      <Home className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>4. Family Details</span>
                    </h2>
                    <div className="space-y-3">
                      <FieldGroup label="Father's Name & Profession" htmlFor="bio-father">
                        <Input
                          id="bio-father"
                          type="text"
                          value={fatherName}
                          onChange={(e) => setFatherName(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Mother's Name & Profession" htmlFor="bio-mother">
                        <Input
                          id="bio-mother"
                          type="text"
                          value={motherName}
                          onChange={(e) => setMotherName(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Brothers & Sisters" htmlFor="bio-siblings">
                        <Input
                          id="bio-siblings"
                          type="text"
                          value={siblings}
                          onChange={(e) => setSiblings(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-3 border-t border-[var(--border-soft)]">
                    <h2 className="text-xs font-bold text-[var(--warning)] uppercase tracking-wider flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>4. Career Details &amp; Objective</span>
                    </h2>
                    <div className="space-y-3">
                      <FieldGroup label="Career Objective" htmlFor="bio-objective">
                        <textarea
                          id="bio-objective"
                          rows={2}
                          value={jobObjective}
                          onChange={(e) => setJobObjective(e.target.value)}
                          className="w-full rounded-xl px-3.5 py-2.5 text-sm font-medium border focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Work Experience" htmlFor="bio-experience">
                        <Input
                          id="bio-experience"
                          type="text"
                          value={experience}
                          onChange={(e) => setExperience(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                      <FieldGroup label="Key Skills" htmlFor="bio-skills">
                        <Input
                          id="bio-skills"
                          type="text"
                          value={skills}
                          onChange={(e) => setSkills(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                    </div>
                  </div>
                )}

                {/* Contact Details */}
                <div className="space-y-3 pt-3 border-t border-[var(--border-soft)]">
                  <h2 className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>5. Contact Information</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FieldGroup label="Phone / WhatsApp" htmlFor="bio-phone">
                      <Input
                        id="bio-phone"
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <FieldGroup label="Email Address" htmlFor="bio-email">
                      <Input
                        id="bio-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={inputStyle}
                      />
                    </FieldGroup>
                    <div className="sm:col-span-2">
                      <FieldGroup label="Residential Address" htmlFor="bio-address">
                        <Input
                          id="bio-address"
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          style={inputStyle}
                        />
                      </FieldGroup>
                    </div>
                  </div>
                </div>

                <PrivacyNote
                  runsInBrowser={true}
                  customText="100% Private & Client-side: All biodata text and uploaded photos remain in your browser with zero server logging."
                />
              </div>

              {/* Live A4 Document Preview (Right 6 Cols) */}
              <div className="lg:col-span-6 space-y-4 biodata-preview-col min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 no-print">
                  <h2 className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
                    <span>Live 1-Page A4 Sheet Preview</span>
                  </h2>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="editorial-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print / Save A4 PDF</span>
                  </button>
                </div>

                {/* Authentic A4 Printable Document Sheet */}
                <div
                  ref={printContainerRef}
                  id="biodata-sheet"
                  className="rounded-2xl p-6 sm:p-8 transition-all border-[1.5px]"
                  style={{
                    backgroundColor: activePaper.sheetBg,
                    borderColor: activePaper.sheetBorder,
                    color: '#17140F',
                    boxShadow: '5px 5px 0 var(--shadow-hard)',
                  }}
                >
                  {/* Header Auspicious Title */}
                  <div
                    className="text-center pb-4 border-b border-dashed"
                    style={{ borderColor: activePaper.sectionBorder }}
                  >
                    {theme === 'vedic' && biodataType === 'marriage' && (
                      <p
                        className="text-xs font-bold tracking-widest uppercase"
                        style={{ color: activePaper.accentText }}
                      >
                        || Shree Ganeshay Namah ||
                      </p>
                    )}
                    {theme === 'islamic' && biodataType === 'marriage' && (
                      <p
                        className="text-xs font-bold tracking-widest uppercase"
                        style={{ color: activePaper.accentText }}
                      >
                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ (In the Name of Allah)
                      </p>
                    )}
                    <h3
                      className="mt-1 text-2xl font-serif font-black tracking-tight"
                      style={{ color: activePaper.accentText }}
                    >
                      {biodataType === 'marriage'
                        ? 'MATRIMONIAL BIODATA'
                        : 'CURRICULUM VITAE / BIODATA'}
                    </h3>
                  </div>

                  {/* Photo & Main Info Top Banner */}
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <h4 className="text-xl font-bold" style={{ color: '#17140F' }}>
                        {fullName}
                      </h4>
                      <p className="text-xs font-medium" style={{ color: '#4A443B' }}>
                        {occupation}
                      </p>
                      <p className="text-xs" style={{ color: '#4A443B' }}>
                        {education}
                      </p>
                      <div className="mt-2 text-xs flex flex-wrap gap-2" style={{ color: '#17140F' }}>
                        <span
                          className="px-2 py-0.5 rounded font-mono"
                          style={{ backgroundColor: activePaper.badgeBg }}
                        >
                          DOB: {dob}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded"
                          style={{ backgroundColor: activePaper.badgeBg }}
                        >
                          Height: {height}
                        </span>
                      </div>
                    </div>

                    {photoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photoUrl}
                        alt={fullName}
                        className="h-28 w-24 object-cover rounded-lg border-2 shrink-0"
                        style={{ borderColor: activePaper.sectionBorder }}
                      />
                    )}
                  </div>

                  {/* Sections Layout */}
                  <div className="mt-5 space-y-4 text-xs" style={{ color: '#17140F' }}>
                    {/* Personal Details */}
                    <div>
                      <h5
                        className="font-bold pb-1 mb-2 border-b uppercase text-xs tracking-wider"
                        style={{
                          color: activePaper.accentText,
                          borderColor: activePaper.sectionBorder,
                        }}
                      >
                        Personal Details
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-3">
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Date of Birth:
                          </span>{' '}
                          {dob}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Time of Birth:
                          </span>{' '}
                          {tob}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Place of Birth:
                          </span>{' '}
                          {pob}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Complexion:
                          </span>{' '}
                          {complexion}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Blood Group:
                          </span>{' '}
                          {bloodGroup}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Height:
                          </span>{' '}
                          {height}
                        </div>
                      </div>
                    </div>

                    {/* Religious / Astrology (Marriage Only) */}
                    {biodataType === 'marriage' && (
                      <div>
                        <h5
                          className="font-bold pb-1 mb-2 border-b uppercase text-xs tracking-wider"
                          style={{
                            color: activePaper.accentText,
                            borderColor: activePaper.sectionBorder,
                          }}
                        >
                          Religious &amp; Astrological Background
                        </h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-3">
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Religion:
                            </span>{' '}
                            {religion}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Caste:
                            </span>{' '}
                            {caste}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Gotra:
                            </span>{' '}
                            {gotra}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Manglik:
                            </span>{' '}
                            {manglik}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Education & Career */}
                    <div>
                      <h5
                        className="font-bold pb-1 mb-2 border-b uppercase text-xs tracking-wider"
                        style={{
                          color: activePaper.accentText,
                          borderColor: activePaper.sectionBorder,
                        }}
                      >
                        Education &amp; Profession
                      </h5>
                      <div className="space-y-1.5">
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Highest Education:
                          </span>{' '}
                          {education}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Occupation:
                          </span>{' '}
                          {occupation}
                        </div>
                        {income && (
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Annual Income:
                            </span>{' '}
                            {income}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Family / Career Objective */}
                    {biodataType === 'marriage' ? (
                      <div>
                        <h5
                          className="font-bold pb-1 mb-2 border-b uppercase text-xs tracking-wider"
                          style={{
                            color: activePaper.accentText,
                            borderColor: activePaper.sectionBorder,
                          }}
                        >
                          Family Background
                        </h5>
                        <div className="space-y-1.5">
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Father:
                            </span>{' '}
                            {fatherName}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Mother:
                            </span>{' '}
                            {motherName}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Siblings:
                            </span>{' '}
                            {siblings}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h5
                          className="font-bold pb-1 mb-2 border-b uppercase text-xs tracking-wider"
                          style={{
                            color: activePaper.accentText,
                            borderColor: activePaper.sectionBorder,
                          }}
                        >
                          Career Summary &amp; Skills
                        </h5>
                        <div className="space-y-1.5">
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Objective:
                            </span>{' '}
                            {jobObjective}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Experience:
                            </span>{' '}
                            {experience}
                          </div>
                          <div>
                            <span className="font-semibold" style={{ color: '#4A443B' }}>
                              Skills:
                            </span>{' '}
                            {skills}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Contact Information */}
                    <div>
                      <h5
                        className="font-bold pb-1 mb-2 border-b uppercase text-xs tracking-wider"
                        style={{
                          color: activePaper.accentText,
                          borderColor: activePaper.sectionBorder,
                        }}
                      >
                        Contact Details
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-3">
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Phone / WhatsApp:
                          </span>{' '}
                          {phone}
                        </div>
                        <div>
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Email:
                          </span>{' '}
                          {email}
                        </div>
                        <div className="sm:col-span-2">
                          <span className="font-semibold" style={{ color: '#4A443B' }}>
                            Address:
                          </span>{' '}
                          {address}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Print / Share Banner */}
                <div
                  className="no-print rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-2)]"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <span>Ready for physical printing on A4 sheet or saving as a PDF.</span>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="editorial-btn-primary w-full sm:w-auto px-5 py-2.5 rounded-xl font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print / Save A4 PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
        whyUseTitle="Respectful, Print-Ready Biodata Formatting"
        whyUseIntro="Create clean, single-page matrimonial or job biodatas that print reliably onto A4 paper without awkward page splits, watermarks, or formatting drift."
        whyUseFeatures={[
          {
            title: 'Auspicious Cultural Themes',
            description:
              'Choose traditional Vedic designs with Ganesh header, Royal Islamic with Bismillah, Rose Gold, or sleek Executive Slate.',
          },
          {
            title: 'Perfect 1-Page A4 Print Layout',
            description:
              'Engineered specifically to fit on a single A4 sheet without awkward page breaks or cropped margins when saved as PDF.',
          },
          {
            title: 'Job & Matrimonial Dual Modes',
            description:
              'Toggle cleanly between family marriage profiles with astrology fields and entry-level employment biodata layouts.',
          },
        ]}
        idealWorkflowsTitle="Ideal Biodata Workflows"
        workflowsTone="sage"
        idealWorkflows={[
          {
            title: 'Matrimonial Family Profiles',
            description:
              'Include birth time, Gotra, Manglik status, family occupations, and a framed portrait ready for WhatsApp or print.',
          },
          {
            title: 'Fresher & Entry-Level Applications',
            description:
              'Switch to Employment Biodata mode to format career objectives, core computer skills, education, and contact info.',
          },
          {
            title: '1-Click A4 Print & PDF Export',
            description:
              'Print clean physical copies or export a border-framed single-page PDF directly from your browser with zero sign-up.',
          },
        ]}
        faqs={[
          {
            question: 'What is included in a traditional Indian marriage biodata?',
            answer:
              "A standard marriage biodata typically includes: (1) Personal Details (DOB, Height, Complexion), (2) Astrology/Birth details (Time/Place of birth, Gotra, Manglik status), (3) Education and Employment details, (4) Family Background (Parents' occupations and siblings), and (5) Contact information.",
          },
          {
            question: 'Can I save the biodata as a PDF?',
            answer:
              "Yes! Simply click 'Print / Save A4 PDF' and select 'Save as PDF' in the print dialog. The document is pre-styled to fit strictly on one single A4 page.",
          },
          {
            question: 'Is my personal biodata information safe?',
            answer:
              'Yes, 100%. ToolOut does not store, log, or send your biodata or photos to any database. Everything stays inside your web browser.',
          },
        ]}
        relatedToolIds={['passport-photo-maker', 'exam-photo-resizer', 'doc-to-pdf']}
      />
    </>
  );
}
