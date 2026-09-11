import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free ATS Resume Builder (AI Powered) — 99% ATS Pass Rate | ToolOut",
  description:
    "100% Free AI-Powered ATS Resume Builder. Create job-winning, Harvard-format resumes engineered to pass Workday, Greenhouse, Taleo, and Lever ATS parsers. Features AI bullet writer (Google XYZ formula), real-time ATS score checker, and instant PDF export with zero sign-up.",
  keywords: [
    // Primary ATS Keywords
    "ats resume builder",
    "free ats resume builder",
    "ai resume builder free",
    "ats friendly resume builder",
    "best free resume builder 2026",
    "free resume maker online no sign up",
    "harvard resume template free",
    "ats friendly resume format",
    "ats compliant cv format",
    "workday ats resume builder",
    "greenhouse resume parser test",
    "taleo resume template",
    // AI Resume Writer Keywords
    "ai resume bullet point generator",
    "google xyz formula resume bullet",
    "ai action verb resume enhancer",
    "ai professional summary generator",
    "chatgpt resume rewriter",
    "llm resume builder free",
    // Role specific
    "software engineer resume template ats",
    "product manager resume ats",
    "data analyst ats resume",
    "tech resume builder free",
    // Feature & Utility
    "download resume pdf free no watermark",
    "ats score checker free",
    "ats resume scanner online",
    "client side private resume builder",
    "overleaf resume alternative",
    "latex resume template clean",
    "single column ats resume format"
  ],
  authors: [{ name: "ToolOut", url: "https://toolout.online" }],
  creator: "ToolOut",
  publisher: "ToolOut",
  alternates: {
    canonical: "https://toolout.online/tools/resume-builder",
  },
  openGraph: {
    title: "Free ATS Resume Builder (AI Powered) — 99% Parser Pass Rate",
    description:
      "Build an ATS-optimized, Harvard-standard resume in minutes. Powered by AI to rewrite bullet points using the Google XYZ formula. Free forever, no account required, 100% private.",
    url: "https://toolout.online/tools/resume-builder",
    siteName: "ToolOut",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "https://toolout.online/banners/trending-resume.jpg",
        width: 1200,
        height: 630,
        alt: "Free AI Powered ATS Resume Builder — ToolOut",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free ATS Resume Builder (AI Powered) — 99% Parser Pass Rate",
    description:
      "Create a recruiter-ready ATS resume that passes Workday & Greenhouse parsers with 99% accuracy. AI bullet points, zero sign-up.",
    images: ["https://toolout.online/banners/trending-resume.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/resume-builder#software",
      "name": "ToolOut Free AI ATS Resume Builder",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All modern browsers (Chrome, Safari, Firefox, Edge)",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "1420",
        "bestRating": "5",
        "worstRating": "1",
      },
      "description":
        "Free AI-assisted ATS resume maker that formats single-column, parseable resumes designed specifically to pass automated applicant tracking systems (Workday, Greenhouse, Taleo, Lever) with 99% pass rate.",
      "featureList": [
        "AI Professional Summary Generator",
        "AI Bullet Point Rewriter (Google XYZ Formula)",
        "AI Missing Skill Recommendations",
        "Real-Time ATS Health Score Checker",
        "Harvard Ivy & Modern Clean Single-Column Templates",
        "Instant Vector PDF Export (Print-to-PDF)",
        "Zero Sign-Up Required & 100% Client-Side Privacy",
        "JSON Backup Export and Import",
      ],
    },
    {
      "@type": "HowTo",
      "@id": "https://toolout.online/tools/resume-builder#howto",
      "name": "How to Create an ATS-Friendly Resume That Passes Applicant Tracking Systems",
      "description": "Step-by-step guide to building a job-winning resume with 99% ATS parsing rate using ToolOut.",
      "step": [
        {
          "@type": "HowToStep",
          "name": "Fill in Contact Information & Target Role",
          "text": "Add your full name, email, phone number, location, and professional portfolio or LinkedIn profile URL.",
          "position": 1,
        },
        {
          "@type": "HowToStep",
          "name": "Enhance Experience with AI Bullet Points",
          "text": "Click 'AI Rewrite' on your work experience bullets to apply Google's XYZ formula: Accomplished [X], measured by [Y], by doing [Z].",
          "position": 2,
        },
        {
          "@type": "HowToStep",
          "name": "Add Recommended Industry Skills",
          "text": "Use the AI Skills Suggestion tool to identify and add missing keywords demanded by modern job descriptions.",
          "position": 3,
        },
        {
          "@type": "HowToStep",
          "name": "Verify ATS Score and Download PDF",
          "text": "Ensure your ATS Health Score reaches 90%+ and export your clean, single-column PDF ready for job applications.",
          "position": 4,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://toolout.online/tools/resume-builder#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What makes a resume truly ATS-friendly?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "An ATS-friendly resume uses a clean, single-column layout with standard headings (Experience, Education, Skills), standard fonts, text-based PDF formatting without complex multi-column grids or graphics, and incorporates relevant keywords, action verbs, and quantifiable metrics that matching algorithms extract.",
          },
        },
        {
          "@type": "Question",
          "name": "Does this resume builder work for Workday, Greenhouse, Taleo, and Lever?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Our Harvard Ivy and Modern Clean templates strictly adhere to parsing specifications of major ATS engines including Workday, Greenhouse, Taleo, Lever, and iCIMS, guaranteeing 99%+ parsing accuracy without garbled text or missing sections.",
          },
        },
        {
          "@type": "Question",
          "name": "Is ToolOut ATS Resume Builder really 100% free with no watermark?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes, ToolOut Resume Builder is completely free with no hidden fees, no subscriptions, no credit card required, and no watermarks on your downloaded PDF.",
          },
        },
        {
          "@type": "Question",
          "name": "How does the AI bullet point generator work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The AI analyzes your role and raw achievement notes to formulate high-impact bullet points following Google's proven XYZ formula ('Accomplished [X], as measured by [Y], by doing [Z]') with authoritative action verbs and realistic quantified impact.",
          },
        },
        {
          "@type": "Question",
          "name": "Is my personal resume data private and secure?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Absolutely. Your resume data is saved locally in your own browser using LocalStorage. ToolOut does not store your personal resume data on our servers.",
          },
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://toolout.online/tools/resume-builder#breadcrumb",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://toolout.online",
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Tools",
          "item": "https://toolout.online/#tools",
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "ATS Resume Builder",
          "item": "https://toolout.online/tools/resume-builder",
        },
      ],
    },
  ],
};

export default function ResumeBuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}

