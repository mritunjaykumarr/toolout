import { Code2, FileText, Lock, Mail, MapPin, Receipt, Type, Wrench, type LucideIcon } from "lucide-react";

interface ToolDemoPreviewProps { toolId: string; category: string; }

const previewByCategory: Record<string, { label: string; detail: string; icon: LucideIcon; accent: string }> = {
  "media-files": { label: "File workspace", detail: "Ready when you are", icon: FileText, accent: "text-rose-200 bg-rose-400/10" },
  "career-hiring": { label: "Career workspace", detail: "Clear next steps", icon: Wrench, accent: "text-amber-200 bg-amber-400/10" },
  "text-content": { label: "Text workspace", detail: "Live results", icon: Type, accent: "text-violet-200 bg-violet-400/10" },
  "business-finance": { label: "Business workspace", detail: "Built for clarity", icon: Receipt, accent: "text-orange-200 bg-orange-400/10" },
  "code-types": { label: "Developer workspace", detail: "Structured output", icon: Code2, accent: "text-indigo-200 bg-indigo-400/10" },
  "web-domain": { label: "Web workspace", detail: "Helpful details", icon: MapPin, accent: "text-emerald-200 bg-emerald-400/10" },
  "email-outreach": { label: "Outreach workspace", detail: "Keep it personal", icon: Mail, accent: "text-cyan-200 bg-cyan-400/10" },
  "transit-travel": { label: "Travel workspace", detail: "Information at a glance", icon: MapPin, accent: "text-orange-200 bg-orange-400/10" },
  "crypto-utils": { label: "Utility workspace", detail: "Fast and local", icon: Lock, accent: "text-sky-200 bg-sky-400/10" },
};

export default function ToolDemoPreview({ toolId, category }: ToolDemoPreviewProps) {
  const preview = previewByCategory[category] ?? previewByCategory["crypto-utils"];
  const Icon = preview.icon;
  const readableId = toolId.replaceAll("-", " ");

  return (
    <div className="tool-demo-preview relative h-32 overflow-hidden rounded-xl border border-slate-700/70 bg-[#091727] p-3 select-none">
      <div className="absolute -right-8 -top-12 h-32 w-32 rounded-full bg-sky-400/[.07] blur-2xl" />
      <div className="relative flex items-center justify-between border-b border-slate-700/60 pb-2.5 text-[10px]">
        <span className="font-semibold text-slate-300">{preview.label}</span>
        <span className="rounded-full border border-slate-600/60 px-2 py-0.5 font-medium text-slate-400">Local</span>
      </div>
      <div className="relative mt-3 flex items-center gap-3">
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${preview.accent}`}><Icon className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1"><div className="h-2 w-24 rounded-full bg-slate-300/80" /><div className="mt-2 h-1.5 w-3/4 rounded-full bg-slate-600/70" /><div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-slate-700" /></div>
      </div>
      <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-[9px] text-slate-500"><span className="truncate capitalize">{readableId}</span><span>{preview.detail}</span></div>
    </div>
  );
}
