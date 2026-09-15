import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit PDF Online Free (No Sign-Up, No Watermark)",
  description:
    "Edit PDF online free with zero sign-up and no watermarks. Add text, sign, and modify files directly in your browser with 100% privacy. Try ToolOut now.",
  keywords: [
    "edit pdf online free",
    "free pdf editor",
    "pdf editor no sign up",
    "free pdf editor no watermark",
    "edit existing text in pdf",
    "sign pdf online free",
    "private pdf editor in browser",
    "client side pdf editor",
    "redact pdf online",
    "whiteout pdf",
    "annotate pdf free",
    "toolout pdf editor"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/pdf-editor",
  },
  openGraph: {
    title: "Edit PDF Online Free (No Sign-Up, No Watermark) | ToolOut",
    description:
      "Edit and sign PDF files directly in your browser with zero server uploads, no watermarks, and no registration. 100% private and free.",
    url: "https://toolout.online/tools/pdf-editor",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Edit PDF Online Free (No Sign-Up, No Watermark) | ToolOut",
    description:
      "In-browser PDF editor & signer with 100% client-side privacy. Zero server uploads, zero watermarks, zero accounts.",
    images: ["https://toolout.online/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://toolout.online/tools/pdf-editor#app",
      "url": "https://toolout.online/tools/pdf-editor",
      "name": "ToolOut Free Online PDF Editor & Signer",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All modern browsers",
      "browserRequirements": "Requires JavaScript. Requires HTML5 Canvas support.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "1250",
        "bestRating": "5",
        "worstRating": "1"
      },
      "description":
        "Free in-browser PDF editor and electronic signature tool. Edit, sign, annotate, whiteout, and redact PDF documents with zero server uploads and no watermark.",
      "featureList": [
        "Client-side processing (100% private)",
        "Zero server file uploads",
        "No registration or email required",
        "No export watermarks",
        "Digital and drawn signature support",
        "Direct text editing and annotations",
        "Redaction and whiteout tools"
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://toolout.online/tools/pdf-editor#breadcrumbs",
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
          "name": "Tools",
          "item": "https://toolout.online/#tools"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "PDF Editor & Signer",
          "item": "https://toolout.online/tools/pdf-editor"
        }
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://toolout.online/tools/pdf-editor#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How can I edit a PDF online for free without signing up?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Open ToolOut's PDF Editor, drop your document into the canvas, apply your edits, signatures, or annotations, and download the finished file immediately. No account creation, email verification, or subscription is required."
          }
        },
        {
          "@type": "Question",
          "name": "Can I edit existing text in a PDF file directly in my browser?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. ToolOut includes direct in-place text editing allowing you to click detected text blocks to modify, correct, or restyle copy directly. You can also overlay new text, whiteout outdated sections, and add annotations without reformatting the layout."
          }
        },
        {
          "@type": "Question",
          "name": "Is it safe to edit confidential PDFs with ToolOut?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. ToolOut operates on a strict zero-server architecture. All rendering and modifications occur in your browser's local sandbox memory using client-side JavaScript. Your files are never transmitted to any external server or saved in the cloud, ensuring full privacy and compliance with GDPR and confidentiality policies."
          }
        },
        {
          "@type": "Question",
          "name": "How do I add a signature to a PDF without paying for software?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Select the Sign tool in the ToolOut toolbar, draw or type your name or upload a PNG signature, position it anywhere on the document, and export your signed PDF instantly with zero fees and no watermark."
          }
        },
        {
          "@type": "Question",
          "name": "Does ToolOut add any watermarks or limit daily document edits?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. Unlike other freemium tools that place watermarks on exported files or restrict you to 1-2 daily tasks, ToolOut is 100% free with unlimited document exports and zero branding watermarks."
          }
        }
      ]
    }
  ]
};

export default function PdfEditorLayout({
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
