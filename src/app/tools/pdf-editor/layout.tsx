import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free PDF Editor Online — Edit Existing Text, Sign & Redact | ToolOut",
  description: "Edit existing text in any PDF directly in your browser. Annotate documents, draw digital signatures, whiteout outdated content, blackout confidential data, and export 100% locally with zero server uploads.",
  keywords: [
    "pdf editor",
    "free pdf editor",
    "edit pdf online",
    "edit pdf text online",
    "edit existing text in pdf",
    "sejda pdf editor alternative",
    "sign pdf online free",
    "redact pdf online",
    "whiteout pdf",
    "annotate pdf free",
    "client side pdf editor",
    "toolout pdf editor"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/pdf-editor",
  },
  openGraph: {
    title: "Free PDF Editor Online — Edit Existing Text, Sign & Redact | ToolOut",
    description: "Edit existing PDF text, sign documents, and redact records in browser. 100% free with zero file uploads.",
    url: "https://toolout.online/tools/pdf-editor",
    siteName: "ToolOut",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free PDF Editor Online | ToolOut",
    description: "Directly edit existing text in any PDF document. 100% private in-browser.",
  }
};

export default function PdfEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
