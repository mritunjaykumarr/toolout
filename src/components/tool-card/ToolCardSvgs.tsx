import React from 'react';

// Style rules for all ToolCard SVGs:
// - viewBox="0 0 300 130"
// - Important content stays inside safe area x: 22..278, y: 12..120
// - Flat shapes only, 1.3-1.5px outline (--art-ink), cream paper (--art-paper)
// - Minimal labels (max 3), Inter 600-700, >= 9px legible text
// - Zero gradients, zero blurs, zero emoji

export const ArtUpiQr = () => (
  <g>
    <rect x="78" y="14" width="144" height="102" rx="10" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Finder Targets */}
    <rect x="90" y="24" width="28" height="28" rx="4" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="95" y="29" width="18" height="18" rx="2" fill="var(--art-ink)" />
    <rect x="182" y="24" width="28" height="28" rx="4" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="187" y="29" width="18" height="18" rx="2" fill="var(--art-ink)" />
    <rect x="90" y="76" width="28" height="28" rx="4" fill="none" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="95" y="81" width="18" height="18" rx="2" fill="var(--art-ink)" />
    {/* Data modules */}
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
    {/* Payment Pill */}
    <g transform="translate(142, 68)">
      <rect x="0" y="0" width="76" height="28" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="8" fill="var(--art-success)" />
      <path d="M11 14l2 2 4-4" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="27" y="18" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill="var(--art-ink)">₹500</text>
    </g>
  </g>
);

export const ArtQrStudio = () => (
  <g>
    <rect x="92" y="12" width="116" height="106" rx="10" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Branded Colored Finder Corners */}
    <rect x="104" y="22" width="26" height="26" rx="5" fill="none" stroke="var(--art-accent)" strokeWidth="1.8" />
    <rect x="110" y="28" width="14" height="14" rx="2.5" fill="var(--art-ink)" />
    <rect x="170" y="22" width="26" height="26" rx="5" fill="none" stroke="var(--art-accent)" strokeWidth="1.8" />
    <rect x="176" y="28" width="14" height="14" rx="2.5" fill="var(--art-ink)" />
    <rect x="104" y="66" width="26" height="26" rx="5" fill="none" stroke="var(--art-accent)" strokeWidth="1.8" />
    <rect x="110" y="72" width="14" height="14" rx="2.5" fill="var(--art-ink)" />
    {/* Center QR dots */}
    <circle cx="150" cy="35" r="5" fill="var(--art-ink)" />
    <circle cx="150" cy="54" r="7" fill="var(--art-accent)" />
    <rect x="136" y="70" width="24" height="10" rx="2" fill="var(--art-ink)" />
    <rect x="170" y="56" width="24" height="12" rx="2" fill="var(--art-ink)" />
    <rect x="170" y="76" width="24" height="14" rx="2" fill="var(--art-ink)" />
    {/* Bottom URL Strip */}
    <rect x="104" y="96" width="92" height="16" rx="4" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="107" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">SCAN SVG LINK</text>
  </g>
);

export const ArtExamPhoto = () => (
  <g>
    <rect x="90" y="12" width="120" height="106" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="98" y="20" width="104" height="62" rx="4" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="150" cy="40" r="13" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
    <path d="M128 72c0-11 10-17 22-17s22 6 22 17z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
    {/* DOP Banner */}
    <rect x="98" y="84" width="104" height="26" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="95" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">ANIL KUMAR</text>
    <text x="150" y="106" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">DOP: 24-11-26</text>
    {/* Size Lock Badge lower left (avoids top-left MOST USED tag) */}
    <g transform="translate(22, 68)">
      <rect x="0" y="0" width="60" height="24" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <circle cx="10" cy="12" r="4.5" fill="var(--art-success)" />
      <path d="M8 12l1.5 1.5 3-3" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
      <text x="19" y="15.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)">34 KB</text>
    </g>
    {/* Verified tag lower right */}
    <g transform="translate(216, 74)">
      <rect x="0" y="0" width="60" height="22" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="30" y="14.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-success)" textAnchor="middle">VERIFIED</text>
    </g>
  </g>
);

export const ArtPassportGrid = () => (
  <g>
    <rect x="74" y="12" width="170" height="106" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {[
      { x: 83, y: 19 }, { x: 122, y: 19 }, { x: 161, y: 19 }, { x: 200, y: 19 },
      { x: 83, y: 64 }, { x: 122, y: 64 }, { x: 161, y: 64 }, { x: 200, y: 64 },
    ].map((pos, idx) => (
      <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
        <rect x="0" y="0" width="35" height="42" rx="3" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.2" />
        <circle cx="17.5" cy="15" r="7" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
        <path d="M6 36c0-6 5.5-10 11.5-10s11.5 4 11.5 10z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
      </g>
    ))}
    <line x1="79" y1="62.5" x2="239" y2="62.5" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="119.5" y1="16" x2="119.5" y2="112" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="158.5" y1="16" x2="158.5" y2="112" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <line x1="197.5" y1="16" x2="197.5" y2="112" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 3" />
    <g transform="translate(22, 54)">
      <rect x="0" y="0" width="46" height="22" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="23" y="14.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">4×6 CUT</text>
    </g>
  </g>
);

export const ArtBiodata = () => (
  <g>
    <rect x="88" y="12" width="128" height="106" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="97" y="20" width="110" height="15" rx="3" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="152" y="31" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">BIODATA</text>
    <rect x="98" y="40" width="28" height="33" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="112" cy="52" r="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
    <path d="M102 69c0-5 4-8 10-8s10 3 10 8z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
    <rect x="134" y="42" width="64" height="5" rx="1.5" fill="var(--art-ink)" />
    <rect x="134" y="51" width="50" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="134" y="59" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="134" y="67" width="42" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <line x1="97" y1="80" x2="207" y2="80" stroke="var(--art-ink)" strokeWidth="1" />
    <rect x="98" y="86" width="100" height="4" rx="1" fill="var(--art-ink)" opacity="0.5" />
    <rect x="98" y="94" width="80" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <rect x="98" y="102" width="92" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <g transform="translate(22, 52)">
      <rect x="0" y="0" width="58" height="24" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="29" y="15.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">1-PAGE A4</text>
    </g>
  </g>
);

export const ArtAgeCalculator = () => (
  <g>
    <rect x="75" y="14" width="150" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <path d="M75 22a8 8 0 0 1 8-8h134a8 8 0 0 1 8 8v14H75z" fill="var(--art-accent)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <text x="150" y="28" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="#ffffff" textAnchor="middle">CUT-OFF AGE</text>
    <g transform="translate(86, 44)">
      <rect x="0" y="0" width="36" height="38" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="18" y="21" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">24</text>
      <text x="18" y="33" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">YRS</text>
    </g>
    <g transform="translate(132, 44)">
      <rect x="0" y="0" width="36" height="38" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="18" y="21" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">08</text>
      <text x="18" y="33" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">MOS</text>
    </g>
    <g transform="translate(178, 44)">
      <rect x="0" y="0" width="36" height="38" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="18" y="21" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">14</text>
      <text x="18" y="33" fontFamily="Inter, sans-serif" fontSize="8" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">DAYS</text>
    </g>
    <rect x="86" y="90" width="128" height="18" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="97" cy="99" r="4" fill="var(--art-success)" />
    <path d="M95 99l1.5 1.5 3-3" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
    <text x="106" y="102" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)">SSC / UPSC OK</text>
  </g>
);

export const ArtDocToPdf = () => (
  <g>
    {/* Shift right slightly so top-left NEW badge stays clean */}
    <g transform="translate(38, 22)">
      <rect x="0" y="0" width="80" height="90" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="10" y="12" width="22" height="24" rx="3" fill="var(--art-stone)" stroke="var(--art-ink)" strokeWidth="1" />
      <rect x="38" y="14" width="32" height="4" rx="1" fill="var(--art-ink)" opacity="0.6" />
      <rect x="38" y="22" width="24" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="44" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
      <rect x="10" y="52" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
      <rect x="12" y="64" width="56" height="18" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="40" y="76" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">3.4 MB</text>
    </g>
    <g transform="translate(133, 55)">
      <circle cx="16" cy="12" r="14" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <path d="M10 12h12M17 7l5 5-5 5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(184, 16)">
      <rect x="0" y="0" width="84" height="96" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="9" y="12" width="66" height="22" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="42" y="26" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">185 KB</text>
      <rect x="9" y="42" width="66" height="4" rx="1" fill="var(--art-ink)" opacity="0.6" />
      <rect x="9" y="50" width="56" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="9" y="58" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="9" y="68" width="66" height="18" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="42" y="80" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">&lt; 200 KB</text>
    </g>
  </g>
);

export const ArtPdfCompressor = () => (
  <g>
    <rect x="96" y="14" width="108" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="110" y="24" width="80" height="22" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="38.5" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">8.5 MB PDF</text>
    {/* Inward compression arrows */}
    <path d="M50 65h36M78 58l8 7-8 7" stroke="var(--art-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M250 65h-36M222 58l-8 7 8 7" stroke="var(--art-ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="110" y="54" width="80" height="14" rx="3" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="150" y="64" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">COMPRESS</text>
    <rect x="110" y="76" width="80" height="26" rx="5" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.4" />
    <text x="150" y="93" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">420 KB</text>
  </g>
);

export const ArtAtsChecker = () => (
  <g>
    <rect x="54" y="14" width="192" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="102" cy="64" r="32" fill="var(--art-lilac)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="102" cy="64" r="25" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="102" y="64" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">94</text>
    <text x="102" y="76" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">ATS OK</text>
    <g transform="translate(148, 25)">
      <rect x="0" y="0" width="86" height="22" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
      <circle cx="10" cy="11" r="4.5" fill="var(--art-success)" />
      <path d="M8 11l1.5 1.5 2.5-2.5" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
      <text x="20" y="14" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="var(--art-ink)">Keywords</text>
      <rect x="0" y="28" width="86" height="22" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
      <circle cx="10" cy="39" r="4.5" fill="var(--art-success)" />
      <path d="M8 39l1.5 1.5 2.5-2.5" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
      <text x="20" y="42" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="var(--art-ink)">Structure</text>
      <rect x="0" y="56" width="86" height="22" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
      <circle cx="10" cy="67" r="4.5" fill="var(--art-success)" />
      <path d="M8 67l1.5 1.5 2.5-2.5" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" />
      <text x="20" y="70" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="var(--art-ink)">Readable</text>
    </g>
  </g>
);

export const ArtRecruiterMatcher = () => (
  <g>
    {/* Left: Resume */}
    <rect x="34" y="16" width="88" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
    <text x="78" y="30" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">RESUME</text>
    <rect x="44" y="38" width="68" height="16" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="78" y="49" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">React + TS</text>
    <rect x="44" y="60" width="68" height="16" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="78" y="71" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">SQL API</text>
    <rect x="44" y="84" width="54" height="5" rx="1.5" fill="var(--art-ink)" opacity="0.35" />
    {/* Center Match Gauge */}
    <circle cx="150" cy="65" r="21" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <text x="150" y="68.5" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="800" fill="var(--art-success)" textAnchor="middle">88%</text>
    {/* Right: Job Desc */}
    <rect x="178" y="16" width="88" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
    <text x="222" y="30" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">ROLE FIT</text>
    <rect x="188" y="38" width="68" height="5" rx="1.5" fill="var(--art-ink)" opacity="0.6" />
    <rect x="188" y="48" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.35" />
    <rect x="188" y="60" width="68" height="18" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="222" y="72" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">1 GAP</text>
    <rect x="188" y="86" width="58" height="5" rx="1.5" fill="var(--art-ink)" opacity="0.35" />
  </g>
);

export const ArtResumeBuilder = () => (
  <g>
    <rect x="86" y="12" width="136" height="106" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="86" y="12" width="44" height="106" rx="6" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="108" cy="28" r="10" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <rect x="94" y="45" width="28" height="4" rx="1" fill="var(--art-ink)" opacity="0.7" />
    <rect x="94" y="53" width="24" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="94" y="59" width="26" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="94" y="69" width="28" height="4" rx="1" fill="var(--art-ink)" opacity="0.7" />
    <rect x="94" y="77" width="22" height="3" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="140" y="22" width="72" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="140" y="32" width="44" height="4" rx="1" fill="var(--art-accent)" />
    <rect x="140" y="44" width="72" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.5" />
    <rect x="140" y="51" width="66" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="140" y="68" width="54" height="4" rx="1" fill="var(--art-accent)" />
    <rect x="140" y="78" width="72" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.5" />
    <rect x="140" y="85" width="66" height="3.5" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <g transform="translate(22, 52)">
      <rect x="0" y="0" width="56" height="24" rx="5" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="28" y="15.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">ATS PDF</text>
    </g>
  </g>
);

export const ArtPdfEditor = () => (
  <g>
    <rect x="74" y="14" width="152" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="90" y="26" width="80" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="90" y="38" width="116" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="90" y="46" width="108" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <rect x="88" y="60" width="72" height="12" rx="2" fill="var(--art-marigold)" opacity="0.7" />
    <rect x="90" y="64" width="68" height="4" rx="1" fill="var(--art-ink)" />
    <line x1="90" y1="93" x2="162" y2="93" stroke="var(--art-ink)" strokeWidth="1.2" strokeDasharray="3 2" />
    <path d="M95 89c8-11 14 5 22-7 6 11 12-4 18-2" fill="none" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" />
    <text x="92" y="105" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)">SIGNED PDF</text>
    <g transform="translate(184, 68) rotate(-45)">
      <rect x="0" y="0" width="32" height="9" rx="2" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <polygon points="32,0 40,4.5 32,9" fill="var(--art-ink)" />
      <polygon points="40,4.5 44,4.5 40,6" fill="var(--art-accent)" />
    </g>
  </g>
);

export const ArtPdfSuite = () => (
  <g>
    {/* 3 Stacked / Fanned PDF Pages */}
    <rect x="64" y="26" width="82" height="84" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" transform="rotate(-6 105 68)" />
    <rect x="154" y="26" width="82" height="84" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" transform="rotate(6 195 68)" />
    <rect x="104" y="16" width="92" height="98" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="116" y="28" width="68" height="18" rx="4" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="150" y="40.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">ALL-IN-1 PDF</text>
    <rect x="116" y="54" width="68" height="14" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="150" y="64" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">MERGE</text>
    <rect x="116" y="72" width="68" height="14" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="150" y="82" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-success)" textAnchor="middle">SPLIT</text>
    <rect x="116" y="90" width="68" height="14" rx="3" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="150" y="100" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">ROTATE</text>
  </g>
);

export const ArtWordToPdf = () => (
  <g>
    <g transform="translate(38, 20)">
      <rect x="0" y="0" width="82" height="90" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="12" y="12" width="58" height="20" rx="4" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="25.5" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">DOCX</text>
      <rect x="12" y="42" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.5" />
      <rect x="12" y="50" width="48" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="12" y="58" width="54" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="12" y="66" width="40" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    </g>
    <g transform="translate(134, 52)">
      <circle cx="16" cy="13" r="14" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <path d="M10 13h12M17 8l5 5-5 5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(180, 20)">
      <rect x="0" y="0" width="82" height="90" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="12" y="12" width="58" height="20" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="25.5" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="800" fill="var(--art-accent)" textAnchor="middle">PDF</text>
      <rect x="12" y="42" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.5" />
      <rect x="12" y="50" width="48" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="12" y="58" width="54" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="12" y="68" width="58" height="14" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="41" y="78" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">READY</text>
    </g>
  </g>
);

export const ArtPdfToWord = () => (
  <g>
    <g transform="translate(38, 20)">
      <rect x="0" y="0" width="82" height="90" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="12" y="12" width="58" height="20" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="25.5" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="800" fill="var(--art-accent)" textAnchor="middle">PDF</text>
      <rect x="12" y="42" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.5" />
      <rect x="12" y="50" width="48" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="12" y="58" width="54" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="12" y="66" width="42" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    </g>
    <g transform="translate(134, 52)">
      <circle cx="16" cy="13" r="14" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <path d="M10 13h12M17 8l5 5-5 5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(180, 20)">
      <rect x="0" y="0" width="82" height="90" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="12" y="12" width="58" height="20" rx="4" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="25.5" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">DOCX</text>
      <rect x="12" y="42" width="58" height="4" rx="1" fill="var(--art-ink)" opacity="0.6" />
      <rect x="12" y="50" width="48" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      {/* Editable text cursor */}
      <line x1="63" y1="47" x2="63" y2="57" stroke="var(--art-accent)" strokeWidth="1.8" />
      <rect x="12" y="68" width="58" height="14" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="41" y="78" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">EDITABLE</text>
    </g>
  </g>
);

export const ArtImageResizer = () => (
  <g>
    <g transform="translate(32, 22)">
      <rect x="0" y="0" width="82" height="86" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <circle cx="24" cy="26" r="8" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1" />
      <path d="M10 56l16-18 13 13 15-20 18 25z" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <rect x="11" y="60" width="60" height="18" rx="4" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="72.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">4.2 MB</text>
    </g>
    <g transform="translate(126, 46)">
      <circle cx="24" cy="18" r="16" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <text x="24" y="21.5" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">-95%</text>
    </g>
    <g transform="translate(186, 22)">
      <rect x="0" y="0" width="82" height="86" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <circle cx="24" cy="26" r="8" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1" />
      <path d="M10 56l16-18 13 13 15-20 18 25z" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <rect x="11" y="60" width="60" height="18" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="41" y="72.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)" textAnchor="middle">180 KB</text>
    </g>
  </g>
);

export const ArtFileConverter = () => (
  <g>
    <g transform="translate(42, 22)">
      <rect x="0" y="0" width="80" height="86" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="14" y="18" width="52" height="26" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="40" y="34.5" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">.PNG</text>
      <text x="40" y="64" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="var(--art-ink)" textAnchor="middle">Input File</text>
    </g>
    <g transform="translate(133, 50)">
      <circle cx="17" cy="15" r="15" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <path d="M10 15h14M18 10l6 5-6 5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g transform="translate(178, 22)">
      <rect x="0" y="0" width="80" height="86" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <rect x="14" y="18" width="52" height="26" rx="5" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="40" y="34.5" fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">.WEBP</text>
      <text x="40" y="64" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="700" fill="var(--art-success)" textAnchor="middle">Converted</text>
    </g>
  </g>
);

export const ArtBgRemover = () => (
  <g>
    {/* Left: Original with shaded bg */}
    <g transform="translate(38, 18)">
      <rect x="0" y="0" width="92" height="94" rx="8" fill="var(--art-stone)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <circle cx="46" cy="34" r="13" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <path d="M24 76c0-13 10-20 22-20s22 7 22 20z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <rect x="14" y="72" width="64" height="15" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="46" y="83" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">ORIGINAL</text>
    </g>
    <g transform="translate(137, 52)">
      <circle cx="13" cy="13" r="12" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <path d="M8 13h10M14 9l4 4-4 4" stroke="var(--art-accent)" strokeWidth="1.7" strokeLinecap="round" />
    </g>
    {/* Right: Checkerboard transparency cutout */}
    <g transform="translate(170, 18)">
      <rect x="0" y="0" width="92" height="94" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) =>
          (row + col) % 2 === 1 ? (
            <rect
              key={`${row}-${col}`}
              x={8 + col * 19}
              y={8 + row * 19}
              width="19"
              height="19"
              fill="var(--art-stone)"
              opacity="0.55"
            />
          ) : null
        )
      )}
      <circle cx="46" cy="34" r="13" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <path d="M24 76c0-13 10-20 22-20s22 7 22 20z" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="12" y="72" width="68" height="15" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="46" y="83" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">NO BG PNG</text>
    </g>
  </g>
);

export const ArtWordCounter = () => (
  <g>
    <rect x="68" y="14" width="164" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="84" y="26" width="132" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <rect x="84" y="36" width="118" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <rect x="84" y="46" width="124" height="4" rx="1" fill="var(--art-ink)" opacity="0.3" />
    <g transform="translate(80, 62)">
      <rect x="0" y="0" width="66" height="42" rx="6" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="33" y="21" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">1,248</text>
      <text x="33" y="34" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">WORDS</text>
    </g>
    <g transform="translate(154, 62)">
      <rect x="0" y="0" width="66" height="42" rx="6" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <text x="33" y="21" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">5.2m</text>
      <text x="33" y="34" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">READ</text>
    </g>
  </g>
);

export const ArtCaseConverter = () => (
  <g>
    <rect x="52" y="14" width="196" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="66" y="26" width="168" height="22" rx="4" fill="var(--art-stone)" stroke="var(--art-ink)" strokeWidth="1.1" />
    <text x="150" y="40.5" fontFamily="monospace" fontSize="10" fontWeight="600" fill="var(--art-ink)" textAnchor="middle">hello world text</text>
    {/* Down arrow */}
    <path d="M150 52v12M145 60l5 5 5-5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="translate(66, 70)">
      <rect x="0" y="0" width="80" height="32" rx="5" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="40" y="20" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">Title Case</text>
    </g>
    <g transform="translate(154, 70)">
      <rect x="0" y="0" width="80" height="32" rx="5" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="40" y="20" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-ink)" textAnchor="middle">UPPER_CASE</text>
    </g>
  </g>
);

export const ArtAiHumanizer = () => (
  <g>
    <g transform="translate(26, 18)">
      <rect x="0" y="0" width="112" height="94" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="64" height="15" rx="3" fill="var(--art-blush)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="42" y="21" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">AI DRAFT</text>
      <rect x="10" y="34" width="92" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="42" width="86" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="50" width="90" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="68" width="76" height="16" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="48" y="79.5" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-accent)" textAnchor="middle">98% AI</text>
    </g>
    <g transform="translate(144, 52)">
      <circle cx="6" cy="13" r="11" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.3" />
      <path d="M2 13h8M6 9l4 4-4 4" stroke="var(--art-accent)" strokeWidth="1.5" strokeLinecap="round" />
    </g>
    <g transform="translate(162, 18)">
      <rect x="0" y="0" width="112" height="94" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="68" height="15" rx="3" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="44" y="21" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">NATURAL</text>
      <rect x="10" y="34" width="92" height="4" rx="1" fill="var(--art-ink)" />
      <rect x="10" y="42" width="86" height="4" rx="1" fill="var(--art-ink)" />
      <rect x="10" y="50" width="90" height="4" rx="1" fill="var(--art-ink)" />
      <rect x="10" y="68" width="82" height="16" rx="3" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="51" y="79.5" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-success)" textAnchor="middle">100% HUMAN</text>
    </g>
  </g>
);

export const ArtInvoice = () => (
  <g>
    <rect x="78" y="12" width="144" height="106" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="92" y="22" width="42" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="166" y="20" width="44" height="12" rx="3" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="188" y="29" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">INVOICE</text>
    <rect x="92" y="40" width="118" height="12" rx="2" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1" />
    <line x1="92" y1="64" x2="210" y2="64" stroke="var(--art-ink)" strokeWidth="1" opacity="0.4" />
    <line x1="92" y1="76" x2="210" y2="76" stroke="var(--art-ink)" strokeWidth="1" opacity="0.4" />
    <line x1="92" y1="88" x2="210" y2="88" stroke="var(--art-ink)" strokeWidth="1" opacity="0.4" />
    <g transform="translate(144, 68) rotate(-12)">
      <rect x="0" y="0" width="58" height="22" rx="4" fill="var(--art-paper)" stroke="var(--art-success)" strokeWidth="1.8" />
      <text x="29" y="15" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="900" fill="var(--art-success)" textAnchor="middle">PAID</text>
    </g>
  </g>
);

export const ArtJsonFormatter = () => (
  <g>
    <rect x="66" y="14" width="168" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <circle cx="80" cy="24" r="3" fill="var(--art-accent)" />
    <circle cx="90" cy="24" r="3" fill="var(--art-marigold)" />
    <circle cx="100" cy="24" r="3" fill="var(--art-success)" />
    <line x1="66" y1="32" x2="234" y2="32" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="80" y="48" fontFamily="monospace" fontSize="9.5" fontWeight="700" fill="var(--art-ink)">{'{'}</text>
    <text x="92" y="61" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-accent)">&quot;status&quot;:</text>
    <text x="148" y="61" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-success)">200,</text>
    <text x="92" y="74" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-accent)">&quot;valid&quot;:</text>
    <text x="142" y="74" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-success)">true</text>
    <text x="80" y="88" fontFamily="monospace" fontSize="9.5" fontWeight="700" fill="var(--art-ink)">{'}'}</text>
    <g transform="translate(172, 82)">
      <rect x="0" y="0" width="52" height="22" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="26" y="15" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)" textAnchor="middle">VALID</text>
    </g>
  </g>
);

export const ArtJsonToTs = () => (
  <g>
    <g transform="translate(30, 18)">
      <rect x="0" y="0" width="102" height="94" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="44" height="14" rx="3" fill="var(--art-lilac)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="32" y="20" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">JSON</text>
      <text x="12" y="42" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-ink)">{'{'}</text>
      <text x="18" y="56" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-accent)">&quot;id&quot;: 1,</text>
      <text x="18" y="70" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-accent)">&quot;ok&quot;: true</text>
      <text x="12" y="84" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-ink)">{'}'}</text>
    </g>
    <g transform="translate(137, 52)">
      <circle cx="13" cy="13" r="12" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <path d="M8 13h10M14 9l4 4-4 4" stroke="var(--art-accent)" strokeWidth="1.7" strokeLinecap="round" />
    </g>
    <g transform="translate(168, 18)">
      <rect x="0" y="0" width="102" height="94" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="54" height="14" rx="3" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="37" y="20" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">TS TYPE</text>
      <text x="10" y="42" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">interface T {'{'}</text>
      <text x="16" y="56" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-success)">id: number</text>
      <text x="16" y="70" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-success)">ok: boolean</text>
      <text x="10" y="84" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">{'}'}</text>
    </g>
  </g>
);

export const ArtPlayground = () => (
  <g>
    <rect x="46" y="14" width="208" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Split divider */}
    <line x1="150" y1="34" x2="150" y2="116" stroke="var(--art-ink)" strokeWidth="1.2" />
    <line x1="46" y1="34" x2="254" y2="34" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="60" cy="24" r="3" fill="var(--art-accent)" />
    <circle cx="70" cy="24" r="3" fill="var(--art-marigold)" />
    <circle cx="80" cy="24" r="3" fill="var(--art-success)" />
    <text x="172" y="27" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">PREVIEW</text>
    {/* Left Code */}
    <text x="56" y="52" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-accent)">&lt;button&gt;</text>
    <text x="64" y="68" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">Click Me</text>
    <text x="56" y="84" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="var(--art-accent)">&lt;/button&gt;</text>
    {/* Right Rendered UI Button */}
    <rect x="168" y="56" width="68" height="28" rx="6" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <text x="202" y="73.5" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">Click Me</text>
  </g>
);

export const ArtDiffChecker = () => (
  <g>
    <g transform="translate(34, 16)">
      <rect x="0" y="0" width="106" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <text x="12" y="20" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">BEFORE</text>
      <rect x="8" y="30" width="90" height="18" rx="3" fill="var(--art-blush)" stroke="var(--art-accent)" strokeWidth="1" />
      <text x="14" y="42" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-accent)">- oldMode()</text>
      <rect x="10" y="56" width="75" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="66" width="82" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="76" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    </g>
    <g transform="translate(160, 16)">
      <rect x="0" y="0" width="106" height="98" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <text x="12" y="20" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">AFTER</text>
      <rect x="8" y="30" width="90" height="18" rx="3" fill="var(--art-mint)" stroke="var(--art-success)" strokeWidth="1" />
      <text x="14" y="42" fontFamily="monospace" fontSize="9" fontWeight="700" fill="var(--art-success)">+ fastMode()</text>
      <rect x="10" y="56" width="75" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="66" width="82" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
      <rect x="10" y="76" width="60" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    </g>
  </g>
);

export const ArtPasswordGenerator = () => (
  <g>
    <rect x="52" y="18" width="196" height="94" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Key bar */}
    <rect x="66" y="30" width="168" height="30" rx="6" fill="var(--art-stone)" stroke="var(--art-ink)" strokeWidth="1.3" />
    <text x="150" y="49" fontFamily="monospace" fontSize="13" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">K9#mP2!xQ8</text>
    {/* Entropy strength bar */}
    <rect x="66" y="70" width="38" height="8" rx="2" fill="var(--art-success)" stroke="var(--art-ink)" strokeWidth="1" />
    <rect x="108" y="70" width="38" height="8" rx="2" fill="var(--art-success)" stroke="var(--art-ink)" strokeWidth="1" />
    <rect x="150" y="70" width="38" height="8" rx="2" fill="var(--art-success)" stroke="var(--art-ink)" strokeWidth="1" />
    <rect x="192" y="70" width="42" height="8" rx="2" fill="var(--art-success)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="66" y="96" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)">STRONG • 16 CHARS</text>
  </g>
);

export const ArtDevUtils = () => (
  <g>
    <rect x="54" y="14" width="192" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <g transform="translate(66, 25)">
      <rect x="0" y="0" width="168" height="22" rx="4" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="10" y="14.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)">UUID</text>
      <text x="48" y="14.5" fontFamily="monospace" fontSize="8.5" fontWeight="600" fill="var(--art-ink)">9b1deb4d-3b7d</text>
    </g>
    <g transform="translate(66, 53)">
      <rect x="0" y="0" width="168" height="22" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="10" y="14.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)">BASE64</text>
      <text x="56" y="14.5" fontFamily="monospace" fontSize="8.5" fontWeight="600" fill="var(--art-ink)">dG9vbG91dA==</text>
    </g>
    <g transform="translate(66, 81)">
      <rect x="0" y="0" width="168" height="22" rx="4" fill="var(--art-lilac)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="10" y="14.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)">SHA-256</text>
      <text x="60" y="14.5" fontFamily="monospace" fontSize="8.5" fontWeight="600" fill="var(--art-ink)">e3b0c44298fc</text>
    </g>
  </g>
);

export const ArtDomainChecker = () => (
  <g>
    <rect x="52" y="16" width="196" height="98" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Domain search bar */}
    <rect x="64" y="26" width="172" height="24" rx="5" fill="var(--art-sky)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="74" y="41.5" fontFamily="monospace" fontSize="10" fontWeight="700" fill="var(--art-ink)">toolout.online</text>
    <rect x="174" y="30" width="56" height="16" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1" />
    <text x="202" y="41" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="800" fill="var(--art-success)" textAnchor="middle">ACTIVE</text>
    {/* WHOIS rows */}
    <text x="66" y="67" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">DNS:</text>
    <rect x="98" y="61" width="130" height="5" rx="1.5" fill="var(--art-ink)" opacity="0.45" />
    <text x="66" y="84" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-ink)">EXP:</text>
    <rect x="98" y="78" width="104" height="5" rx="1.5" fill="var(--art-ink)" opacity="0.45" />
    <text x="66" y="101" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-accent)">SSL:</text>
    <rect x="98" y="95" width="84" height="5" rx="1.5" fill="var(--art-success)" />
  </g>
);

export const ArtOgPreview = () => (
  <g>
    {/* Social Media Share Card */}
    <rect x="64" y="14" width="172" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Banner photo area */}
    <rect x="74" y="22" width="152" height="48" rx="4" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <circle cx="96" cy="38" r="7" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1" />
    <path d="M84 64l24-22 18 14 20-20 26 28z" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1.2" />
    {/* OG Title + Domain Footer */}
    <rect x="74" y="76" width="120" height="6" rx="1.5" fill="var(--art-ink)" />
    <rect x="74" y="86" width="90" height="4" rx="1" fill="var(--art-ink)" opacity="0.4" />
    <text x="74" y="104" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="700" fill="var(--art-accent)">OG:IMAGE • TOOLOUT.ONLINE</text>
  </g>
);

export const ArtBulkMailer = () => (
  <g>
    {/* CSV Rows Left */}
    <g transform="translate(34, 20)">
      <rect x="0" y="0" width="82" height="90" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="10" y="10" width="62" height="16" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1" />
      <text x="41" y="21" fontFamily="Inter, sans-serif" fontSize="8.5" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">CSV LIST</text>
      <rect x="10" y="34" width="62" height="6" rx="1" fill="var(--art-ink)" opacity="0.35" />
      <rect x="10" y="46" width="54" height="6" rx="1" fill="var(--art-ink)" opacity="0.35" />
      <rect x="10" y="58" width="58" height="6" rx="1" fill="var(--art-ink)" opacity="0.35" />
      <rect x="10" y="70" width="48" height="6" rx="1" fill="var(--art-ink)" opacity="0.35" />
    </g>
    <g transform="translate(128, 52)">
      <circle cx="14" cy="13" r="13" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
      <path d="M8 13h12M15 9l5 4-5 4" stroke="var(--art-accent)" strokeWidth="1.7" strokeLinecap="round" />
    </g>
    {/* Mail Envelope Right */}
    <g transform="translate(168, 26)">
      <rect x="0" y="0" width="98" height="66" rx="7" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
      <path d="M2 4l47 34L96 4" fill="none" stroke="var(--art-ink)" strokeWidth="1.4" />
      <rect x="18" y="48" width="62" height="18" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
      <text x="49" y="60.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)" textAnchor="middle">24 SENT</text>
    </g>
  </g>
);

export const ArtQuizMaker = () => (
  <g>
    <rect x="52" y="14" width="196" height="102" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    {/* Question header */}
    <rect x="64" y="23" width="172" height="16" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.1" />
    <text x="72" y="34" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)">Q1. Capital of India?</text>
    {/* Option A */}
    <rect x="64" y="44" width="82" height="22" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
    <circle cx="75" cy="55" r="4.5" fill="none" stroke="var(--art-ink)" strokeWidth="1.1" />
    <text x="85" y="58.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="var(--art-ink)">Mumbai</text>
    {/* Option B (Correct / Ticked) */}
    <rect x="154" y="44" width="82" height="22" rx="4" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.3" />
    <circle cx="165" cy="55" r="5" fill="var(--art-success)" />
    <path d="M162.5 55l1.8 1.8 3.2-3.2" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
    <text x="175" y="58.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-success)">Delhi</text>
    {/* Option C */}
    <rect x="64" y="72" width="82" height="22" rx="4" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.1" />
    <circle cx="75" cy="83" r="4.5" fill="none" stroke="var(--art-ink)" strokeWidth="1.1" />
    <text x="85" y="86.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="600" fill="var(--art-ink)">Jaipur</text>
    {/* Score Chip */}
    <rect x="154" y="72" width="82" height="22" rx="4" fill="var(--art-marigold)" stroke="var(--art-ink)" strokeWidth="1.1" />
    <text x="195" y="86.5" fontFamily="Inter, sans-serif" fontSize="9" fontWeight="800" fill="var(--art-ink)" textAnchor="middle">SCORE 8/10</text>
  </g>
);

export const ArtLinkShortener = () => (
  <g>
    {/* Long URL Bar */}
    <rect x="44" y="18" width="212" height="26" rx="6" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.4" />
    <text x="56" y="34.5" fontFamily="monospace" fontSize="9" fontWeight="600" fill="var(--art-ink)" opacity="0.6">https://toolout.online/tools/very-long...</text>
    {/* Down arrow */}
    <path d="M150 47v14M145 56l5 5 5-5" stroke="var(--art-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Short Link Chip + Small QR */}
    <rect x="44" y="66" width="154" height="44" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="54" y="76" width="134" height="24" rx="5" fill="var(--art-mint)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <text x="121" y="91.5" fontFamily="monospace" fontSize="10" fontWeight="800" fill="var(--art-success)" textAnchor="middle">/s/offer26</text>
    {/* Small QR tile */}
    <rect x="208" y="66" width="48" height="44" rx="8" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="217" y="74" width="12" height="12" rx="2" fill="var(--art-ink)" />
    <rect x="235" y="74" width="12" height="12" rx="2" fill="var(--art-ink)" />
    <rect x="217" y="92" width="12" height="12" rx="2" fill="var(--art-ink)" />
    <rect x="235" y="92" width="12" height="12" rx="2" fill="var(--art-accent)" />
  </g>
);

// Neutral fallback that never resembles a wrong specific tool
export const ArtNeutralFallback = () => (
  <g>
    <rect x="114" y="30" width="72" height="70" rx="14" fill="var(--art-paper)" stroke="var(--art-ink)" strokeWidth="1.5" />
    <rect x="134" y="48" width="14" height="14" rx="3" fill="var(--art-ink)" />
    <rect x="152" y="48" width="14" height="14" rx="3" fill="var(--art-accent)" />
    <rect x="134" y="66" width="14" height="14" rx="3" fill="var(--art-sand)" stroke="var(--art-ink)" strokeWidth="1.2" />
    <rect x="152" y="66" width="14" height="14" rx="3" fill="var(--art-ink)" />
  </g>
);
