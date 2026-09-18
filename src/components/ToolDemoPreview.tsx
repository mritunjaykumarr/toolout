interface ToolDemoPreviewProps { toolId: string; category: string; }

const imageByTool: Record<string, string> = {
  // Career & Hiring
  "resume-builder": "/banners/trending-resume.jpg",
  "ats-checker": "/banners/trending-ats.jpg",
  "recruiter-matcher": "/banners/trending-ats.jpg",
  "biodata-maker": "/banners/tool-biodata.jpg",
  "age-calculator": "/banners/tool-age-calc.jpg",
  "exam-photo-resizer": "/banners/tool-exam-photo.jpg",

  // PDF & Media
  "pdf-editor": "/banners/trending-pdf.jpg",
  "pdf-suite": "/banners/trending-pdf.jpg",
  "pdf-compressor": "/banners/trending-pdf.jpg",
  "word-to-pdf": "/banners/trending-converter.jpg",
  "pdf-to-word": "/banners/trending-converter.jpg",
  "file-converter": "/banners/trending-converter.jpg",
  "image-resizer": "/banners/trending-image.jpg",
  "passport-photo-maker": "/banners/tool-passport-photo.jpg",
  "doc-to-pdf": "/banners/tool-doc-to-pdf.jpg",

  // Developer & Code
  "json-to-ts": "/banners/tool-json-to-ts.jpg",
  "json-formatter": "/banners/tool-json-formatter.jpg",
  "diff-checker": "/banners/tool-diff-checker.jpg",
  "playground": "/banners/tool-playground.jpg",
  "dev-utils": "/banners/tool-dev-utils.jpg",

  // Web & Domain
  "og-preview": "/banners/tool-og-preview.jpg",
  "domain-checker": "/banners/tool-domain-checker.jpg",
  "qr-code-generator": "/banners/tool-qr-code.jpg",

  // Text & Business
  "word-counter": "/banners/tool-word-counter.jpg",
  "case-converter": "/banners/tool-case-converter.jpg",
  "invoice-generator": "/banners/tool-invoice.jpg",
  "upi-qr-generator": "/banners/tool-upi-qr.jpg",
  "password-generator": "/banners/tool-password-gen.jpg",

  // Outreach & Travel
  "bulk-mailer": "/banners/trending-mailer.jpg",
  "irctc": "/banners/tool-irctc.jpg",
};

const labelByCategory: Record<string, string> = {
  "media-files": "File workspace",
  "career-hiring": "Career workspace",
  "text-content": "Text workspace",
  "business-finance": "Business workspace",
  "code-types": "Developer workspace",
  "web-domain": "Web workspace",
  "email-outreach": "Outreach workspace",
  "transit-travel": "Travel workspace",
  "crypto-utils": "Utility workspace",
};

export default function ToolDemoPreview({ toolId, category }: ToolDemoPreviewProps) {
  const image = imageByTool[toolId] ?? "/images/toolout-hero-v3.png";
  const title = toolId.replaceAll("-", " ");

  return (
    <div className="tool-demo-preview group/image relative h-40 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900">
      <img src={image} alt={`${title} tool preview`} className="h-full w-full object-cover transition-transform duration-500 group-hover/image:scale-[1.04]" loading="lazy" decoding="async" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#071321]/95 via-[#071321]/18 to-transparent" />
      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3"><div><span className="rounded-full border border-white/15 bg-slate-950/65 px-2 py-1 text-[9px] font-semibold uppercase tracking-[.1em] text-sky-100 backdrop-blur-sm">{labelByCategory[category] ?? "Tool workspace"}</span><p className="mt-2 truncate text-xs font-semibold capitalize text-white">{title}</p></div><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[9px] font-medium text-emerald-100 backdrop-blur-sm">Private</span></div>
    </div>
  );
}
