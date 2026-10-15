import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/pdf-editor", "Edit PDF Online Free (No Sign-Up, No Watermark)", "Edit PDF online free with zero sign-up and no watermarks. Add text, sign, and modify files directly in your browser with 100% privacy. Try ToolOut now."),
  keywords: [
    "edit pdf online free",
    "free pdf editor",
    "pdf editor no sign up",
    "free pdf editor no watermark",
    "edit existing text in pdf",
    "sign pdf online free",
    "private pdf editor in browser",
    "client side pdf editor",
    "add visual overlays to pdf online",
    "whiteout pdf",
    "annotate pdf free",
    "toolout pdf editor"
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://www.toolout.online/tools/pdf-editor#app",
      "url": "https://www.toolout.online/tools/pdf-editor",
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
      "description":
        "Free in-browser PDF editor and electronic signature tool. Edit, sign, annotate, whiteout, and add visual overlays to PDF documents with zero server uploads and no watermark.",
      "featureList": [
        "Client-side processing (100% private)",
        "Zero server file uploads",
        "No registration or email required",
        "No export watermarks",
        "Digital and drawn signature support",
        "Direct text editing and annotations",
        "Visual overlaysion and whiteout tools"
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.toolout.online/tools/pdf-editor#breadcrumbs",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://www.toolout.online"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Tools",
          "item": "https://www.toolout.online/#tool-directory"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "PDF Editor & Signer",
          "item": "https://www.toolout.online/tools/pdf-editor"
        }
      ]
    },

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
