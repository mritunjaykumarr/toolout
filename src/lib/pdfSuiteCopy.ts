import type { ToolShellProps } from "@/components/tool-shell/ToolShell";

// The PDF pages share one workspace, so each needs its own guide. Keep every statement in step
// with what pdfSuiteCore.ts really does, including its limits.

export type PdfGuideKey = "suite" | "pdf-compressor" | "word-to-pdf" | "pdf-to-word";

type PdfPageCopy = Pick<
  ToolShellProps,
  | "whyUseTitle"
  | "whyUseIntro"
  | "whyUseFeatures"
  | "idealWorkflowsTitle"
  | "idealWorkflows"
  | "faqs"
  | "relatedToolIds"
>;

export const PDF_PAGE_COPY: Record<PdfGuideKey, PdfPageCopy> = {
  suite: {
    whyUseTitle: "Complete Browser-Native PDF Suite",
    whyUseIntro: "Handle everyday document preparation — from merging application attachments and shrinking scanned packets to converting Word and PDF files — in a single distraction-free workspace.",
    whyUseFeatures: [
    {
      title: "11 Essential PDF Tools in One Place",
      description:
        "Merge, split, compress, rotate, watermark, number pages, delete pages, inspect metadata, and convert between Word (.docx), images, and PDF.",
    },
    {
      title: "Smart & Extreme Compression",
      description:
        "Strip redundant metadata with lossless stream compaction or recompress heavy scan pages when size matters more than selectable text.",
    },
    {
      title: "Zero Watermarks & Zero Upload Limits",
      description:
        "All parsing and rebuilding runs inside your browser without upload size caps, daily quotas, or account sign-ups.",
    },
  ],
    idealWorkflowsTitle: "Ideal PDF Suite Workflows",
    idealWorkflows: [
    {
      title: "Application Packet Assembly",
      description:
        "Combine resumes, cover letters, certificates, and scanned images into a single ordered, page-numbered PDF ready for submission.",
    },
    {
      title: "Word & PDF Round-Tripping",
      description:
        "Convert clean Word (.docx) drafts to A4 PDFs or extract readable PDF text back into editable Word paragraphs for fast revisions.",
    },
    {
      title: "Document Cleanup & Protection",
      description:
        "Delete blank or outdated pages, fix sideways scans by 90°/180°/270°, and stamp diagonal confidential watermarks before sharing.",
    },
  ],
    faqs: [
    {
      question: "Are my PDFs or Word documents uploaded to a server?",
      answer:
        "No. Every operation in ToolOut PDF Suite — merging, splitting, compressing, Word conversion, watermarking, and metadata inspection — runs entirely inside your browser using pdf-lib, PDF.js, mammoth, and docx.",
    },
    {
      question:
        "What is the difference between Smart Stream and Extreme PDF compression?",
      answer:
        "Smart Stream Mode strips redundant metadata and optimizes object streams without altering page visuals. Extreme Compression renders and recompresses heavy image-based pages at optimized JPEG density for maximum size reduction.",
    },
    {
      question: "Can I extract specific page ranges when splitting a PDF?",
      answer:
        "Yes. Enter individual page numbers or ranges such as 1, 3-5, 8 in the Split / Extract tab to export only those pages into a clean new PDF.",
    },
  ],
    relatedToolIds: ["pdf-compressor", "word-to-pdf", "pdf-to-word"],
  },
  "pdf-compressor": {
    whyUseTitle: "How to choose the right compression mode",
    whyUseIntro:
      "PDFs get heavy for different reasons. A phone scan is large because every page is a photo. A typed report is usually small already, and only carries some extra structure. Pick the mode that matches your file.",
    whyUseFeatures: [
      {
        title: "Use Smart mode for typed documents",
        description:
          "Smart mode rebuilds the file structure and clears the title, author and creator fields. Pages look the same and text stays selectable. Savings are often small, and if the rebuilt file is not smaller you get your original back.",
      },
      {
        title: "Use Extreme mode for scans and photos",
        description:
          "Extreme mode redraws every page as a compressed JPEG. This can shrink photo-heavy scans a lot, but text can no longer be selected or searched, links stop working, and small print may look softer.",
      },
      {
        title: "Check the result before you submit it",
        description:
          "Compare the two sizes shown after compression, then open the download at 100% zoom. Read the smallest text, such as roll numbers, dates and stamps. If it is hard to read, go back to Smart mode.",
      },
    ],
    idealWorkflowsTitle: "Getting under an upload limit",
    idealWorkflows: [
      {
        title: "A scan that is too large",
        description:
          "Try Extreme mode first. If the portal asks for an exact limit such as 100 KB or 200 KB, the Document to PDF tool is the better choice because it works towards a target size.",
      },
      {
        title: "A resume that is too large",
        description:
          "Stay on Smart mode so recruiters and applicant systems can still read the text. If it is still too big, shrink the photo in your original document and export the PDF again.",
      },
      {
        title: "A long file with extra pages",
        description:
          "Removing pages nobody needs often saves more than compression. Use Delete Pages or Split in this workspace first, then compress what is left.",
      },
    ],
    faqs: [
      {
        question: "Why did my PDF not get any smaller?",
        answer:
          "It was probably optimized already. Smart mode does not touch image quality, so a file made mostly of compressed photos has little left to remove. Extreme mode may help, but on a short typed document it can even produce a larger file, because it replaces compact text with page images.",
      },
      {
        question: "Can I still copy text after compressing?",
        answer:
          "After Smart mode, yes. After Extreme mode, no, because each page becomes a picture. Keep your original file if you may need to search, copy or edit the text later.",
      },
      {
        question: "Can I compress to exactly 200 KB?",
        answer:
          "Not on this page. It reduces size without aiming at a number. Use the Document to 100/200KB PDF tool when a form gives you a fixed limit.",
      },
      {
        question: "Is my PDF uploaded while it is being compressed?",
        answer:
          "No. The file is read and rebuilt inside your browser tab. Very large files depend on your device's memory, so a phone may struggle with a file that a laptop handles easily.",
      },
    ],
    relatedToolIds: ["doc-to-pdf", "word-to-pdf", "pdf-to-word"],
  },
  "word-to-pdf": {
    whyUseTitle: "What this Word to PDF converter keeps",
    whyUseIntro:
      "This converter takes the text of a .docx file and sets it on clean A4 pages. It suits plain letters, notes and statements. It is not a copy of Word's own layout, so check the list below before you use it for a designed document.",
    whyUseFeatures: [
      {
        title: "Kept: your words and paragraphs",
        description:
          "Paragraph text is carried over in order, wrapped to the page width in 11-point Helvetica, with even margins and a centered page number at the bottom of each page.",
      },
      {
        title: "Not kept: styling and objects",
        description:
          "Bold text, colors, custom fonts, images, headers and table grids are not reproduced. Text inside a table is kept as plain lines. Use Word's Save as PDF when the design matters.",
      },
      {
        title: "Best for English and Western European text",
        description:
          "The built-in font does not include Hindi, other Indian scripts, Arabic or Chinese. A document that uses them will not convert here. Export it from Word or Google Docs instead.",
      },
    ],
    idealWorkflowsTitle: "When a plain A4 PDF is enough",
    idealWorkflows: [
      {
        title: "Letters and applications",
        description:
          "Turn a typed leave application, cover letter or statement of purpose into a PDF when the portal does not accept .docx files.",
      },
      {
        title: "Working without Word",
        description:
          "Open a .docx on a shared or borrowed computer that has no office software, and save a readable copy without installing anything.",
      },
      {
        title: "Notes for printing",
        description:
          "Get a simple black-on-white version of class notes or meeting minutes with page numbers already added.",
      },
    ],
    faqs: [
      {
        question: "Why does my PDF look different from the Word file?",
        answer:
          "The converter reads only the text and lays it out again in one standard style. Fonts, colors, pictures and column layouts are left behind. For a formatted resume or brochure, use Save as PDF in Word or the ToolOut Resume Builder.",
      },
      {
        question: "Can I convert an old .doc file?",
        answer:
          "No, only .docx files work. Open the .doc file in Word, Google Docs or LibreOffice, save it as .docx, and then convert it here.",
      },
      {
        question: "Will Hindi text convert correctly?",
        answer:
          "Not at the moment. The PDF uses a standard Latin font without Devanagari letters. Google Docs can export a Hindi document to PDF with the right font included.",
      },
      {
        question: "Can I edit the PDF afterwards?",
        answer:
          "Yes. Open it in the ToolOut PDF Editor to add text, a signature or a highlight. For larger wording changes, edit the Word file and convert it again.",
      },
    ],
    relatedToolIds: ["pdf-to-word", "pdf-compressor", "resume-builder"],
  },
  "pdf-to-word": {
    whyUseTitle: "What you get in the Word file",
    whyUseIntro:
      "This tool pulls the selectable text out of a PDF and places it in a new .docx file, so you can edit it without typing it all again. It recovers wording, not page design.",
    whyUseFeatures: [
      {
        title: "Text, line by line",
        description:
          "Each line of the PDF becomes its own paragraph in 11-point type, read from the top of the page to the bottom. A small page label marks where each page after the first begins.",
      },
      {
        title: "No images or table grids",
        description:
          "Pictures, logos, colors and table borders are not copied. Words in table cells that sit on the same line are joined with spaces, so you will need to rebuild the table in Word.",
      },
      {
        title: "Check pages with columns",
        description:
          "Text on the same height is read as one line. On a two-column page, the left and right columns can be mixed together. Compare those pages with the PDF before you rely on them.",
      },
    ],
    idealWorkflowsTitle: "Good uses for extracted text",
    idealWorkflows: [
      {
        title: "Updating an old letter",
        description:
          "Recover the wording of a contract, notice or letter when the original Word file is lost, then apply your own formatting.",
      },
      {
        title: "Reusing a single-column resume",
        description:
          "Bring the text of an old resume into Word, or copy it into the Resume Builder, rather than retyping each job and date.",
      },
      {
        title: "Quoting from a report",
        description:
          "Move long passages into a document where you can search, comment on and shorten them. Keep the PDF open to check figures.",
      },
    ],
    faqs: [
      {
        question: "Why does it say no readable text was found?",
        answer:
          "Your PDF is probably a scan, which is a photo of a page and not real text. This tool does not include text recognition (OCR). To test a PDF, try selecting a word with your mouse. If you cannot, it needs OCR first.",
      },
      {
        question: "Why is every line a separate paragraph?",
        answer:
          "A PDF stores where each piece of text sits and does not reliably record where paragraphs end. Keeping the lines separate avoids guessing. In Word, Find and Replace can join them again.",
      },
      {
        question: "Does it work with Google Docs and LibreOffice?",
        answer:
          "The download is a standard .docx file, so you can open it in Word, Google Docs or LibreOffice Writer.",
      },
      {
        question: "Can I keep the original layout?",
        answer:
          "Not with this tool. If you only need small changes and want the page to look the same, use the PDF Editor to add text on top of the original PDF.",
      },
    ],
    relatedToolIds: ["word-to-pdf", "pdf-editor", "pdf-compressor"],
  },
};
