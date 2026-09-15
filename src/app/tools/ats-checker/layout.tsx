import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free ATS Resume Checker & Scanner (AI-Powered) — Instant Score | ToolOut",
  description:
    "100% Free AI ATS Resume Checker & Scanner. Upload your resume (PDF, Word DOCX, or TXT) to audit ATS compatibility against Workday, Greenhouse, Taleo, and Lever. Get an instant 0–100 score, missing keywords, Google XYZ impact bullet rewrites, and 100% private in-browser analysis.",
  keywords: [
    "ats resume checker",
    "free ats resume checker",
    "ats resume scanner",
    "check resume ats score free",
    "ai resume checker",
    "resume score checker online",
    "workday ats resume test",
    "greenhouse resume checker",
    "taleo ats scanner",
    "lever resume parsing test",
    "resume keyword scanner",
    "resume job description match",
    "free resume review online",
    "ats resume checker pdf",
    "google xyz formula resume check",
    "best free ats scanner 2026",
    "harvard resume ats checker",
  ],
  authors: [{ name: "ToolOut", url: "https://toolout.online" }],
  creator: "ToolOut",
  publisher: "ToolOut",
  alternates: {
    canonical: "https://toolout.online/tools/ats-checker",
  },
  openGraph: {
    title: "Free ATS Resume Checker & Scanner (AI-Powered) — Instant Score",
    description:
      "Audit your resume against Fortune 500 ATS algorithms (Workday, Greenhouse, Taleo). Get your ATS score, missing keywords, and recruiter bullet rewrites in seconds. 100% private, no signup.",
    url: "https://toolout.online/tools/ats-checker",
    siteName: "ToolOut",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free ATS Resume Checker & Scanner (AI-Powered)",
    description:
      "Check your resume ATS score for free. Upload PDF/DOCX or paste text. Uncover missing keywords and format issues before applying.",
    creator: "@toolout",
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

export default function AtsCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://toolout.online/tools/ats-checker#webapp",
        "name": "Free ATS Resume Checker & Scanner",
        "url": "https://toolout.online/tools/ats-checker",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "All",
        "browserRequirements": "Requires JavaScript. Requires HTML5.",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
        },
        "description":
          "100% Free online AI ATS Resume Checker and Scanner. Upload PDF or DOCX resumes to inspect ATS compatibility, keyword match rate, action verbs, and quantifiable impact metrics.",
        "featureList": [
          "Zero-server upload privacy: PDF & DOCX parsed locally in the browser",
          "Workday, Greenhouse, Taleo, and Lever parsing compliance checks",
          "Keyword gap analysis with 1-click recommendations",
          "Google XYZ formula impact evaluation & bullet rewriting",
          "Target Job Description matching engine",
          "Detailed 0-100 ATS readiness score and executive recruiter review",
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://toolout.online/tools/ats-checker#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://toolout.online"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Career Tools",
            "item": "https://toolout.online/#career-hiring"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "AI ATS Resume Checker",
            "item": "https://toolout.online/tools/ats-checker"
          }
        ]
      },
      {
        "@type": "HowTo",
        "@id": "https://toolout.online/tools/ats-checker#howto",
        "name": "How to Check and Optimize Your Resume for ATS Parsers",
        "description": "Step-by-step guide to testing your resume against applicant tracking systems and optimizing it for 80%+ pass rates.",
        "step": [
          {
            "@type": "HowToStep",
            "position": 1,
            "name": "Upload Your Resume",
            "text": "Upload your resume in PDF, Word DOCX, or text format, or paste your resume content directly into the tool.",
            "url": "https://toolout.online/tools/ats-checker"
          },
          {
            "@type": "HowToStep",
            "position": 2,
            "name": "Add Optional Target Job Description",
            "text": "Paste the target job posting to analyze semantic keyword gaps and match percentage against recruiter requirements.",
            "url": "https://toolout.online/tools/ats-checker"
          },
          {
            "@type": "HowToStep",
            "position": 3,
            "name": "Run Free ATS Deep Scan",
            "text": "Click 'Run Free ATS Deep Scan' to get an instant 0–100 score, missing keywords, and Google XYZ impact rewrites.",
            "url": "https://toolout.online/tools/ats-checker"
          },
          {
            "@type": "HowToStep",
            "position": 4,
            "name": "Fix Issues in Harvard Resume Builder",
            "text": "Incorporate missing keywords and rewrite bullet points using the Google XYZ formula in our free Harvard resume builder.",
            "url": "https://toolout.online/tools/resume-builder"
          }
        ]
      },
      {
        "@type": "FAQPage",
        "@id": "https://toolout.online/tools/ats-checker#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What is an ATS Resume Checker and how does it work?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "An ATS (Applicant Tracking System) Resume Checker simulates how enterprise hiring algorithms (such as Workday, Greenhouse, Taleo, and Lever) scan, parse, and rank job applicant resumes. It extracts your text, evaluates your structural layout, scores keyword density, detects quantifiable metrics, and gives you an actionable 0–100 score.",
            },
          },
          {
            "@type": "Question",
            "name": "Is my resume kept private and secure?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, 100%. ToolOut processes your uploaded PDF and DOCX files directly inside your browser client using Web Workers and local array buffers. Your resume file is never saved or stored on any server or shared with third-party recruiters.",
            },
          },
          {
            "@type": "Question",
            "name": "What is a good ATS score to get interview calls?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "An ATS score of 80% or higher is considered Tier-1 and typically places your resume in the top 10% of applicants, passing automatic ATS screeners and reaching human recruiters.",
            },
          },
          {
            "@type": "Question",
            "name": "Can ATS read PDF resumes?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, standard text-based single-column PDFs are fully readable by modern ATS systems like Workday and Greenhouse. However, PDFs exported as flattened images or complex multi-column Canva graphics often fail parsing completely.",
            },
          },
          {
            "@type": "Question",
            "name": "What file formats can I upload to this ATS Checker?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "You can upload PDF (.pdf), Microsoft Word (.docx), or plain text (.txt) files. You can also paste your resume text directly into the scanner.",
            },
          },
          {
            "@type": "Question",
            "name": "What is Google's XYZ resume formula?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Google's XYZ formula is 'Accomplished [X], as measured by [Y], by doing [Z]'. It transforms passive duty descriptions into high-impact, quantifiable achievements that ATS algorithms and recruiters reward.",
            },
          },
          {
            "@type": "Question",
            "name": "How does comparing against a Job Description improve my score?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Modern ATS platforms rank resumes using semantic search and keyword frequency matching against the target job posting. By pasting the job description, ToolOut pinpoints the exact skills and keywords you are missing for that specific opening.",
            },
          },
          {
            "@type": "Question",
            "name": "Is this tool completely free with no limits?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, ToolOut's ATS Resume Checker is 100% free with unlimited scans, no email signup, no trial limits, and no watermark.",
            },
          },
        ],
      },
    ],
  };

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
