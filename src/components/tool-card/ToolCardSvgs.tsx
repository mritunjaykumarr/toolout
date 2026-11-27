import React from 'react';

// Art tokens reference:
// --art-ink: ink outline (#17140F)
// --art-paper: white/cream paper fill (#FFFCF5)
// --art-accent: vermilion (#C73E14 / #FF7A4D)
// --art-success: forest green (#2F6B4A / #7FD3A0)

export const ArtUpiQr = () => (
  <g>
    {/* QR code paper card */}
    <rect x="78" y="14" width="144" height="102" rx="10" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* QR Top Left Finder */}
    <rect x="90" y="24" width="28" height="28" rx="4" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="95" y="29" width="18" height="18" rx="2" fill="var(--art-ink)" />

    {/* QR Top Right Finder */}
    <rect x="182" y="24" width="28" height="28" rx="4" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="187" y="29" width="18" height="18" rx="2" fill="var(--art-ink)" />

    {/* QR Bottom Left Finder */}
    <rect x="90" y="76" width="28" height="28" rx="4" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="95" y="81" width="18" height="18" rx="2" fill="var(--art-ink)" />

    {/* QR Data pixel blocks */}
    <rect x="126" y="24" width="10" height="10" rx="1.5" fill="var(--art-ink)" />
    <rect x="142" y="24" width="8" height="8" rx="1" fill="var(--art-ink)" />
    <rect x="156" y="24" width="12" height="10" rx="1.5" fill="var(--art-ink)" />
    <rect x="126" y="42" width="16" height="8" rx="1" fill="var(--art-ink)" />
    <rect x="150" y="38" width="18" height="12" rx="1.5" fill="var(--art-ink)" />
    <rect x="126" y="58" width="48" height="10" rx="1.5" fill="var(--art-ink)" />
    <rect x="182" y="60" width="12" height="8" rx="1" fill="var(--art-ink)" />
    <rect x="130" y="76" width="12" height="12" rx="1.5" fill="var(--art-ink)" />
    <rect x="150" y="74" width="24" height="8" rx="1" fill="var(--art-ink)" />
    <rect x="182" y="76" width="28" height="12" rx="1.5" fill="var(--art-ink)" />
    <rect x="130" y="94" width="44" height="10" rx="1.5" fill="var(--art-ink)" />
    <rect x="182" y="94" width="14" height="10" rx="1.5" fill="var(--art-ink)" />

    {/* Floating Indian Rupee Payment Chip */}
    <g transform="translate(142, 68)">
      <rect x="0" y="0" width="76" height="28" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="8" fill="var(--art-success)" />
      <path d="M11 14l2 2 4-4" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="27" y="18" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill="var(--art-ink)">₹500</text>
    </g>
  </g>
);

export const ArtExamPhoto = () => (
  <g>
    {/* Candidate Photo Card */}
    <rect x="88" y="12" width="124" height="106" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Inner Passport Silhouette */}
    <rect x="96" y="20" width="108" height="64" rx="4" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
    {/* Head */}
    <circle cx="150" cy="40" r="14" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
    {/* Shoulders */}
    <path d="M128 72c0-12 10-18 22-18s22 6 22 18z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />

    {/* DOP / Name stamp banner */}
    <rect x="96" y="86" width="108" height="24" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="96" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">ANIL KUMAR</text>
    <text x="150" y="106" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="600" fill="var(--art-accent)" textAnchor="middle">DOP: 24-11-2026</text>

    {/* 20-50 KB Verified Pill */}
    <g transform="translate(16, 26)">
      <rect x="0" y="0" width="66" height="24" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <circle cx="10" cy="12" r="5" fill="var(--art-success)" />
      <path d="M8 12l1.5 1.5 3-3" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
      <text x="20" y="16" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)">34 KB</text>
    </g>

    {/* SSC / UPSC accepted tag */}
    <g transform="translate(218, 76)">
      <rect x="0" y="0" width="66" height="22" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="33" y="15" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-success)" textAnchor="middle">VERIFIED</text>
    </g>
  </g>
);

export const ArtPassportGrid = () => (
  <g>
    {/* 4x6 Photo paper sheet */}
    <rect x="65" y="12" width="170" height="106" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* 8 passport photos in 4x2 grid */}
    {[
      { x: 74, y: 19 }, { x: 113, y: 19 }, { x: 152, y: 19 }, { x: 191, y: 19 },
      { x: 74, y: 64 }, { x: 113, y: 64 }, { x: 152, y: 64 }, { x: 191, y: 64 },
    ].map((pos, idx) => (
      <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
        <rect x="0" y="0" width="35" height="42" rx="3" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.2" />
        <circle cx="17.5" cy="15" r="7" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
        <path d="M6 36c0-6 5.5-10 11.5-10s11.5 4 11.5 10z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
      </g>
    ))}

    {/* Dashed cut scissor lines */}
    <line x1="70" y1="62.5" x2="230" y2="62.5" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="110.5" y1="16" x2="110.5" y2="112" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="149.5" y1="16" x2="149.5" y2="112" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="188.5" y1="16" x2="188.5" y2="112" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />

    {/* Scissor cut badge */}
    <g transform="translate(18, 52)">
      <rect x="0" y="0" width="44" height="22" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="22" y="15" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">4×6 CUT</text>
    </g>
  </g>
);

export const ArtBiodata = () => (
  <g>
    {/* A4 Sheet */}
    <rect x="85" y="10" width="130" height="110" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Header banner */}
    <rect x="95" y="18" width="110" height="14" rx="3" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="28" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">BIODATA</text>

    {/* Photo square */}
    <rect x="96" y="38" width="28" height="34" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="110" cy="50" r="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
    <path d="M100 68c0-5 4-8 10-8s10 3 10 8z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />

    {/* Profile Text rows */}
    <rect x="132" y="40" width="66" height="5" rx="1.5" fill="var(--art-ink)" />
    <rect x="132" y="49" width="50" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="132" y="57" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="132" y="65" width="42" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />

    {/* Section 2: Education / Family */}
    <line x1="95" y1="78" x2="205" y2="78" stroke="var(--art-ink)" strokeWidth="1" />
    <rect x="96" y="84" width="102" height="4" rx="1" fill="var(--art-ink)" opacity="0.5" />
    <rect x="96" y="92" width="80" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <rect x="96" y="100" width="94" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />

    {/* Respectful marriage/job seal */}
    <g transform="translate(18, 48)">
      <rect x="0" y="0" width="58" height="24" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="29" y="16" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">1-PAGE A4</text>
    </g>
  </g>
);

export const ArtAgeCalculator = () => (
  <g>
    {/* Calendar card */}
    <rect x="75" y="14" width="150" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Calendar top bar */}
    <path d="M75 22a8 8 0 0 1 8-8h134a8 8 0 0 1 8 8v12H75z" fill="var(--art-accent)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <text x="150" y="27" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="#ffffff" textAnchor="middle">CUT-OFF ELIGIBILITY</text>

    {/* Metric boxes: Years, Months, Days */}
    <g transform="translate(86, 44)">
      <rect x="0" y="0" width="36" height="38" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="18" y="22" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">24</text>
      <text x="18" y="32" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="600" fill="var(--art-ink)" textAnchor="middle">YEARS</text>
    </g>

    <g transform="translate(132, 44)">
      <rect x="0" y="0" width="36" height="38" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="18" y="22" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">08</text>
      <text x="18" y="32" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="600" fill="var(--art-ink)" textAnchor="middle">MONTHS</text>
    </g>

    <g transform="translate(178, 44)">
      <rect x="0" y="0" width="36" height="38" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="18" y="22" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">14</text>
      <text x="18" y="32" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="600" fill="var(--art-ink)" textAnchor="middle">DAYS</text>
    </g>

    {/* Bottom category badge: OBC / SC Relaxation eligible */}
    <rect x="86" y="90" width="128" height="18" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="97" cy="99" r="4" fill="var(--art-success)" />
    <path d="M95 99l1.5 1.5 3-3" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
    <text x="106" y="102" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)">ELIGIBLE FOR SSC/UPSC</text>
  </g>
);

export const ArtDocToPdf = () => (
  <g>
    {/* Left source document: heavy Aadhaar scan */}
    <g transform="translate(35, 20)">
      <rect x="0" y="0" width="80" height="92" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="10" y="12" width="22" height="24" rx="3" fill="var(--art-stone)" stroke="var(--art-ink)" strokeWidth="1" />
      <rect x="38" y="14" width="32" height="4" rx="1" fill="var(--art-ink)" opacity="0.6" />
      <rect x="38" y="22" width="24" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="44" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
      <rect x="10" y="52" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
      {/* Heavy size label */}
      <rect x="14" y="66" width="52" height="18" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="40" y="78" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">3.4 MB</text>
    </g>

    {/* Center arrow */}
    <g transform="translate(132, 54)">
      <circle cx="16" cy="12" r="14" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <path d="M10 12h12M17 7l5 5-5 5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>

    {/* Right target document: 100/200 KB PDF */}
    <g transform="translate(185, 14)">
      <rect x="0" y="0" width="82" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="10" y="12" width="62" height="22" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="26" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)" textAnchor="middle">PDF 185 KB</text>
      
      <rect x="10" y="42" width="62" height="4" rx="1" fill="var(--art-ink)" opacity="0.6" />
      <rect x="10" y="50" width="54" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="58" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />

      {/* Target locked badge */}
      <rect x="10" y="70" width="62" height="18" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <circle cx="20" cy="79" r="4" fill="var(--art-success)" />
      <path d="M18 79l1.5 1.5 3-3" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
      <text x="42" y="82" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">UNDER 200KB</text>
    </g>
  </g>
);

export const ArtAtsChecker = () => (
  <g>
    {/* Resume Card */}
    <rect x="60" y="14" width="180" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* ATS Score Circle Gauge */}
    <circle cx="106" cy="62" r="32" fill="var(--art-lilac)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="106" cy="62" r="26" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="106" y="62" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">94</text>
    <text x="106" y="73" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="700" fill="var(--art-success)" textAnchor="middle">ATS SCORE</text>

    {/* Audit items checklist */}
    <g transform="translate(150, 26)">
      <rect x="0" y="0" width="80" height="20" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <circle cx="9" cy="10" r="4" fill="var(--art-success)" />
      <path d="M7.5 10l1 1 2-2" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
      <text x="18" y="13" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="600" fill="var(--art-ink)">Keywords: 98%</text>

      <rect x="0" y="26" width="80" height="20" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <circle cx="9" cy="36" r="4" fill="var(--art-success)" />
      <path d="M7.5 36l1 1 2-2" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
      <text x="18" y="39" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="600" fill="var(--art-ink)">Layout: Clean</text>

      <rect x="0" y="52" width="80" height="20" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <circle cx="9" cy="62" r="4" fill="var(--art-success)" />
      <path d="M7.5 62l1 1 2-2" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" />
      <text x="18" y="65" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="600" fill="var(--art-ink)">Font: Standard</text>
    </g>
  </g>
);

export const ArtResumeBuilder = () => (
  <g>
    {/* Resume Sheet */}
    <rect x="80" y="10" width="140" height="110" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Left column sidebar (skills, contact) */}
    <rect x="80" y="10" width="45" height="110" rx="6" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="102" cy="26" r="10" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <rect x="88" y="44" width="28" height="4" rx="1" fill="var(--art-ink)" opacity="0.7" />
    <rect x="88" y="52" width="24" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="88" y="58" width="26" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="88" y="68" width="28" height="4" rx="1" fill="var(--art-ink)" opacity="0.7" />
    <rect x="88" y="76" width="22" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="88" y="82" width="25" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />

    {/* Right column main experience */}
    <rect x="134" y="20" width="76" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="134" y="30" width="45" height="4" rx="1" fill="var(--art-accent)" />
    <rect x="134" y="42" width="76" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.5" />
    <rect x="134" y="49" width="70" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="134" y="56" width="74" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.4" />

    <rect x="134" y="68" width="55" height="4" rx="1" fill="var(--art-accent)" />
    <rect x="134" y="78" width="76" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.5" />
    <rect x="134" y="85" width="68" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="134" y="92" width="72" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.4" />

    {/* PDF export stamp */}
    <g transform="translate(18, 48)">
      <rect x="0" y="0" width="52" height="24" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="26" y="16" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">EXPORT PDF</text>
    </g>
  </g>
);

export const ArtPdfEditor = () => (
  <g>
    {/* PDF Page */}
    <rect x="75" y="14" width="150" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* PDF Content lines */}
    <rect x="92" y="26" width="80" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="92" y="38" width="116" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="92" y="46" width="108" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="92" y="54" width="112" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />

    {/* Yellow highlighter stroke */}
    <rect x="90" y="62" width="70" height="12" rx="2" fill="var(--art-marigold)" opacity="0.6" />
    <rect x="92" y="66" width="66" height="4" rx="1" fill="var(--art-ink)" />

    {/* Signature line & pen drawn signature */}
    <line x1="92" y1="94" x2="160" y2="94" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 2" />
    <path d="M96 90c8-12 14 6 22-8 6 12 12-4 18-2" fill="none" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" />
    <text x="94" y="103" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="700" fill="var(--art-ink)">SIGNATURE</text>

    {/* Floating Pen tool */}
    <g transform="translate(186, 68) rotate(-45)">
      <rect x="0" y="0" width="34" height="9" rx="2" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <polygon points="34,0 42,4.5 34,9" fill="var(--art-ink)" />
      <polygon points="42,4.5 45,4.5 42,6" fill="var(--art-accent)" />
    </g>
  </g>
);

export const ArtImageResizer = () => (
  <g>
    {/* Source Heavy Image Card */}
    <g transform="translate(30, 22)">
      <rect x="0" y="0" width="84" height="86" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <circle cx="26" cy="28" r="9" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1" />
      <path d="M10 64l18-22 14 16 16-24 16 30z" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      {/* Before size */}
      <rect x="12" y="58" width="60" height="18" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="42" y="70" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">4.2 MB</text>
    </g>

    {/* Center arrow with percentage reduction */}
    <g transform="translate(126, 44)">
      <circle cx="24" cy="18" r="16" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <text x="24" y="22" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)" textAnchor="middle">-95%</text>
    </g>

    {/* Target Light Image Card */}
    <g transform="translate(186, 22)">
      <rect x="0" y="0" width="84" height="86" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <circle cx="26" cy="28" r="9" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1" />
      <path d="M10 64l18-22 14 16 16-24 16 30z" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      {/* After size */}
      <rect x="12" y="58" width="60" height="18" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="42" y="70" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="800" fill="var(--art-success)" textAnchor="middle">180 KB</text>
    </g>
  </g>
);

export const ArtWordCounter = () => (
  <g>
    {/* Text notebook page */}
    <rect x="70" y="14" width="160" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Notebook lines */}
    <rect x="85" y="26" width="130" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <rect x="85" y="36" width="118" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <rect x="85" y="46" width="124" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />

    {/* Real-time stats chips */}
    <g transform="translate(82, 62)">
      <rect x="0" y="0" width="64" height="42" rx="6" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="32" y="22" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">1,248</text>
      <text x="32" y="34" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">WORDS</text>
    </g>

    <g transform="translate(154, 62)">
      <rect x="0" y="0" width="64" height="42" rx="6" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="32" y="22" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">5.2 min</text>
      <text x="32" y="34" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">READ TIME</text>
    </g>
  </g>
);

export const ArtAiHumanizer = () => (
  <g>
    {/* Split before / after cards */}
    <g transform="translate(25, 18)">
      <rect x="0" y="0" width="115" height="94" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="60" height="14" rx="3" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="40" y="20" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">ROBOTIC AI</text>
      <rect x="10" y="32" width="95" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="40" width="88" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="48" width="92" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="56" width="70" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      {/* 98% AI detected pill */}
      <rect x="10" y="70" width="74" height="15" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="47" y="81" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">98% AI Detected</text>
    </g>

    {/* Center spark arrow */}
    <g transform="translate(144, 52)">
      <circle cx="6" cy="12" r="11" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <path d="M2 12h8M6 8l4 4-4 4" stroke="var(--art-accent)" strokeWidth="1.5" strokeLinecap="round" />
    </g>

    <g transform="translate(160, 18)">
      <rect x="0" y="0" width="115" height="94" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="64" height="14" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="42" y="20" fontFamily="Inter, sans-serif" fontSize="7" fontWeight="700" fill="var(--art-success)" textAnchor="middle">100% HUMAN</text>
      <rect x="10" y="32" width="95" height="4" rx="1" fill="var(--art-ink)" />
      <rect x="10" y="40" width="88" height="4" rx="1" fill="var(--art-ink)" />
      <rect x="10" y="48" width="92" height="4" rx="1" fill="var(--art-ink)" />
      <rect x="10" y="56" width="70" height="4" rx="1" fill="var(--art-ink)" />
      {/* 0% AI detected pill */}
      <rect x="10" y="70" width="78" height="15" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="49" y="81" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">Bypass AI Filters</text>
    </g>
  </g>
);

export const ArtInvoice = () => (
  <g>
    {/* Invoice Paper */}
    <rect x="80" y="10" width="140" height="110" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Header bar */}
    <rect x="92" y="20" width="40" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="175" y="20" width="34" height="8" rx="2" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="192" y="26" fontFamily="Inter, sans-serif" fontSize="6.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">INVOICE</text>

    {/* Table rows */}
    <rect x="92" y="38" width="116" height="12" rx="2" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1" />
    <line x1="92" y1="62" x2="208" y2="62" stroke="var(--art-ink)" strokeWidth="1" opacity="0.4" />
    <line x1="92" y1="74" x2="208" y2="74" stroke="var(--art-ink)" strokeWidth="1" opacity="0.4" />
    <line x1="92" y1="86" x2="208" y2="86" stroke="var(--art-ink)" strokeWidth="1" opacity="0.4" />

    {/* Paid Stamp */}
    <g transform="translate(142, 68) rotate(-12)">
      <rect x="0" y="0" width="58" height="22" rx="4" fill="none" stroke="var(--art-success)" strokeWidth="1.8" />
      <text x="29" y="15" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="900" fill="var(--art-success)" textAnchor="middle">PAID</text>
    </g>
  </g>
);

export const ArtJsonFormatter = () => (
  <g>
    {/* Terminal / Code Window */}
    <rect x="70" y="14" width="160" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    
    {/* Terminal top header dots */}
    <circle cx="84" cy="24" r="3" fill="var(--art-accent)" />
    <circle cx="93" cy="24" r="3" fill="var(--art-marigold)" />
    <circle cx="102" cy="24" r="3" fill="var(--art-success)" />
    <line x1="70" y1="32" x2="230" y2="32" stroke="var(--art-ink)" strokeWidth="1" />

    {/* Colorized formatted JSON code */}
    <text x="84" y="46" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">{"{"}</text>
    <text x="94" y="58" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-accent)">"status":</text>
    <text x="138" y="58" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-success)">200,</text>
    <text x="94" y="70" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-accent)">"valid":</text>
    <text x="134" y="70" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-success)">true,</text>
    <text x="94" y="82" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-accent)">"data":</text>
    <text x="130" y="82" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-ink)">{"[ ... ]"}</text>
    <text x="84" y="94" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">{"}"}</text>

    {/* Valid Badge */}
    <g transform="translate(170, 78)">
      <rect x="0" y="0" width="48" height="20" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="24" y="14" fontFamily="Inter, sans-serif" fontSize="7.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">VALID</text>
    </g>
  </g>
);

export const ArtDiffChecker = () => (
  <g>
    {/* Left (Red Deleted) */}
    <g transform="translate(35, 16)">
      <rect x="0" y="0" width="105" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="12" width="40" height="6" rx="1.5" fill="var(--art-ink)" />
      
      {/* Red strikethrough deletion block */}
      <rect x="8" y="28" width="89" height="16" rx="3" fill="var(--art-blush)" stroke="var(--art-accent)" strokeWidth="1" />
      <text x="14" y="39" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-accent)">- oldConfig()</text>

      <rect x="10" y="52" width="75" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="62" width="82" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="72" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    </g>

    {/* Right (Green Added) */}
    <g transform="translate(160, 16)">
      <rect x="0" y="0" width="105" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="12" width="40" height="6" rx="1.5" fill="var(--art-ink)" />

      {/* Green addition block */}
      <rect x="8" y="28" width="89" height="16" rx="3" fill="var(--art-mint)" stroke="var(--art-success)" strokeWidth="1" />
      <text x="14" y="39" fontFamily="monospace" fontSize="8" fontWeight="700" fill="var(--art-success)">+ newFastConfig()</text>

      <rect x="10" y="52" width="75" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="62" width="82" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="72" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    </g>
  </g>
);

export const ArtGenericTool = ({ title }: { title: string }) => (
  <g>
    <rect x="70" y="16" width="160" height="98" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="150" cy="50" r="18" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.3" />
    <path d="M142 50l5 5 11-11" stroke="var(--art-accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="90" y="78" width="120" height="18" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="90" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">
      {title.toUpperCase().slice(0, 18)}
    </text>
  </g>
);
