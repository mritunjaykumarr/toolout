"use client";

import { DragEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, ChevronUp, CircleGauge, Copy, FileText, Loader2, ShieldCheck, Sparkles, Trash2, Upload, WandSparkles, X } from "lucide-react";
import { trackToolEvent } from "@/lib/toolAnalytics";

type Mode = "humanize" | "check";
type Analysis = { aiLikelihood: number; humanLike: number; summary: string; signals: string[]; words: number };
type PageResult = Analysis & { page: number; text: string; error?: string; open?: boolean };
const TONES = ["Natural", "Professional", "Warm", "Concise"];
const MAX_FILE_BYTES = 25 * 1024 * 1024;

function docxSections(text: string) {
  const sections: string[] = []; let current = "";
  for (const paragraph of text.split(/\f|\n{2,}/).filter(Boolean)) {
    if (current && current.length + paragraph.length > 3_500) { sections.push(current.trim()); current = ""; }
    current += `${paragraph}\n\n`;
  }
  if (current.trim()) sections.push(current.trim());
  return sections;
}

function Donut({ value }: { value: number }) {
  return <div className="grid size-36 place-items-center rounded-full" style={{ background: `conic-gradient(#f45b67 ${value}%, #22c993 ${value}% 100%)` }} aria-label={`${value}% AI-likelihood estimate`}><div className="grid size-[104px] place-items-center rounded-full bg-[#0f1726] text-center"><strong className="text-3xl">{value}%</strong><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">AI estimate</span></div></div>;
}

export default function AiHumanizerPage() {
  const [mode, setMode] = useState<Mode>("humanize");
  const [tone, setTone] = useState("Natural");
  const [text, setText] = useState(""); const [humanized, setHumanized] = useState("");
  const [loading, setLoading] = useState(false); const [copied, setCopied] = useState(false); const [error, setError] = useState("");
  const [fileName, setFileName] = useState(""); const [fileSize, setFileSize] = useState(0); const [uploadState, setUploadState] = useState("");
  const [results, setResults] = useState<PageResult[]>([]); const fileInput = useRef<HTMLInputElement>(null);
  const words = useMemo(() => (text.trim().match(/\S+/g) || []).length, [text]);
  const average = useMemo(() => results.length ? Math.round(results.reduce((sum, item) => sum + item.aiLikelihood, 0) / results.length) : 0, [results]);
  const analyzedWords = useMemo(() => results.reduce((sum, item) => sum + item.words, 0), [results]);

  const requestHumanize = async () => {
    if (!text.trim() || loading) return; setLoading(true); setError(""); setHumanized(""); trackToolEvent("tool_processing_started", "ai-humanizer");
    try { const response = await fetch("/api/humanize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, tone }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "The text could not be humanized."); setHumanized(data.result); trackToolEvent("tool_processing_completed", "ai-humanizer"); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The text could not be humanized."); trackToolEvent("tool_processing_failed", "ai-humanizer"); }
    finally { setLoading(false); }
  };

  const checkPage = async (pageText: string): Promise<Analysis> => {
    const response = await fetch("/api/ai-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: pageText }) });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || "This page could not be checked."); return data;
  };

  const chooseFile = async (file?: File) => {
    if (!file || loading) return;
    setError(""); setResults([]); setFileName(""); setFileSize(0); setUploadState("");
    if (!/\.(pdf|docx)$/i.test(file.name)) { setError("Choose a PDF or DOCX document."); return; }
    if (file.size > MAX_FILE_BYTES) { setError("Keep the document under 25 MB."); return; }
    setLoading(true); setFileName(file.name); setFileSize(file.size); setUploadState("Uploading document securely…"); trackToolEvent("file_upload_started", "ai-humanizer");
    try {
      const form = new FormData(); form.append("file", file);
      const stored = await fetch("/api/document-upload", { method: "POST", body: form }); const storedData = await stored.json();
      if (!stored.ok) throw new Error(storedData.error || "The document could not be uploaded.");
      setUploadState(storedData.uploaded ? "Uploaded securely. Extracting pages…" : "Extracting pages locally…");
      const buffer = await file.arrayBuffer(); const pageTexts: string[] = [];
      if (file.name.toLowerCase().endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist"); pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const pdf = await pdfjs.getDocument({ data: buffer }).promise;
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) { const page = await pdf.getPage(pageNumber); const content = await page.getTextContent(); pageTexts.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" ").trim()); }
      } else { const mammoth = await import("mammoth"); const extracted = await mammoth.extractRawText({ arrayBuffer: buffer }); pageTexts.push(...docxSections(extracted.value)); }
      if (!pageTexts.some(Boolean)) throw new Error("No selectable text was found. Scan-based PDFs need OCR before they can be reviewed.");
      setUploadState(`Reviewing ${pageTexts.length} ${pageTexts.length === 1 ? "page" : "pages"}…`);
      const next: PageResult[] = [];
      for (let index = 0; index < pageTexts.length; index += 1) {
        const pageText = pageTexts[index];
        try { const analysis = await checkPage(pageText); next.push({ ...analysis, page: index + 1, text: pageText, open: index === 0 }); }
        catch (reason) { next.push({ page: index + 1, text: pageText, aiLikelihood: 0, humanLike: 0, words: 0, signals: [], summary: "", error: reason instanceof Error ? reason.message : "Analysis failed.", open: index === 0 }); }
        setResults([...next]);
      }
      setUploadState("Analysis complete."); trackToolEvent("tool_processing_completed", "ai-humanizer");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "The document could not be processed."); setUploadState(""); trackToolEvent("tool_processing_failed", "ai-humanizer"); }
    finally { setLoading(false); }
  };

  const copyOutput = async () => { if (!humanized) return; await navigator.clipboard.writeText(humanized); setCopied(true); window.setTimeout(() => setCopied(false), 1800); };
  const removeDocument = () => { setFileName(""); setFileSize(0); setResults([]); setUploadState(""); setError(""); if (fileInput.current) fileInput.current.value = ""; };
  const nav = (next: Mode) => <button onClick={() => setMode(next)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${mode === next ? "bg-[#078bfa]/15 text-cyan-300" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>{next === "humanize" ? <WandSparkles size={17} /> : <ShieldCheck size={17} />}{next === "humanize" ? "Humanizer" : "AI Checker"}</button>;

  return <main className="min-h-screen bg-[#080d16] text-[#f3f6fc]"><div className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
    <div className="mb-5 flex items-center gap-2 text-xs text-slate-400"><Link href="/#tool-directory" className="inline-flex items-center gap-1 hover:text-white"><ArrowLeft size={14} />All tools</Link><span>/</span><span>ToolOut Studio</span></div>
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="rounded-2xl border border-[#263348] bg-[#0b1220] p-3 lg:sticky lg:top-5 lg:h-fit"><div className="mb-5 flex items-center gap-2 px-2 pt-1 text-sm font-semibold"><span className="grid size-8 place-items-center rounded-lg bg-[#078bfa] text-white"><Sparkles size={16} /></span>ToolOut Studio</div><p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">Workspace</p>{nav("humanize")}{nav("check")}</aside>
      <section className="min-w-0"><header className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-cyan-300">{mode === "humanize" ? "Humanizer" : "AI Checker"}</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{mode === "humanize" ? "Make your writing sound natural" : "Check a document page by page"}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{mode === "humanize" ? "Rewrite your draft in a natural voice while preserving its meaning, facts, and intent." : "Upload a PDF or DOCX to review AI-likelihood estimates and examine individual pages."}</p></div></header>
      {mode === "humanize" ? <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]"><div className="overflow-hidden rounded-2xl border border-[#263348] bg-[#0f1726]"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263348] px-4 py-3"><div className="flex flex-wrap gap-1">{TONES.map((option) => <button key={option} onClick={() => setTone(option)} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${tone === option ? "bg-[#078bfa] text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>{option}</button>)}</div><span className="text-xs text-slate-500">{words.toLocaleString()} words · {text.length.toLocaleString()}/12,000 characters</span></div><div className="grid md:grid-cols-2"><section className="flex min-h-[455px] flex-col border-b border-[#263348] md:border-b-0 md:border-r"><div className="flex items-center justify-between px-5 py-4"><div><h2 className="text-sm font-semibold">Your text</h2><p className="mt-1 text-xs text-slate-500">Paste or edit the draft you want to refine.</p></div><button onClick={() => { setText(""); setHumanized(""); setError(""); }} disabled={!text && !humanized} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white disabled:opacity-30"><Trash2 size={14} />Clear</button></div><textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste your draft here…" className="min-h-[280px] flex-1 resize-none bg-transparent px-5 pb-5 text-sm leading-7 outline-none placeholder:text-slate-600" /><div className="border-t border-[#263348] p-4"><button onClick={requestHumanize} disabled={!text.trim() || loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#078bfa] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40">{loading ? <Loader2 size={16} className="animate-spin" /> : <WandSparkles size={16} />}{loading ? "Humanizing…" : "Humanize Text"}</button></div></section><section className="flex min-h-[455px] flex-col"><div className="flex items-center justify-between px-5 py-4"><div><h2 className="text-sm font-semibold">Humanized result</h2><p className="mt-1 text-xs text-slate-500">Review and make the final wording yours.</p></div><button onClick={copyOutput} disabled={!humanized} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white disabled:opacity-30">{copied ? <Check size={14} className="text-[#22c993]" /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}</button></div><div className="flex-1 overflow-auto whitespace-pre-wrap px-5 pb-5 text-sm leading-7 text-slate-300">{humanized || <div className="grid min-h-48 place-items-center text-center text-slate-600"><div><WandSparkles className="mx-auto mb-3" size={24} /><p>Your improved draft will appear here.</p></div></div>}</div></section></div></div><aside className="space-y-5"><div className="rounded-2xl border border-[#263348] bg-[#0f1726] p-5"><h2 className="text-sm font-semibold">Writing tips</h2><ul className="mt-4 space-y-3 text-xs leading-5 text-slate-400">{["Preserve the original meaning.", "Use clear, natural language.", "Avoid repetitive phrasing.", "Review factual accuracy.", "Edit the final result before using it."].map((tip) => <li key={tip} className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-cyan-300" />{tip}</li>)}</ul></div></aside></div> : <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"><div className="space-y-5"><div onDrop={(event) => { event.preventDefault(); void chooseFile(event.dataTransfer.files[0]); }} onDragOver={(event) => event.preventDefault()} className="rounded-2xl border border-dashed border-[#078bfa]/60 bg-[#0f1726] p-6 sm:p-8"><input ref={fileInput} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden onChange={(event) => void chooseFile(event.target.files?.[0])} /><div className="flex flex-col items-center text-center"><span className="grid size-12 place-items-center rounded-2xl bg-[#078bfa]/15 text-cyan-300"><Upload size={22} /></span><h2 className="mt-4 text-base font-semibold">Upload a PDF or DOCX</h2><p className="mt-2 max-w-md text-sm leading-6 text-slate-400">Drag and drop your document here, or browse files from your device. Maximum file size: 25 MB.</p><button onClick={() => fileInput.current?.click()} disabled={loading} className="mt-5 rounded-xl border border-[#263348] bg-[#151f30] px-4 py-2.5 text-sm font-medium hover:border-[#078bfa] disabled:opacity-40">Browse files</button></div>{fileName && <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#263348] bg-[#151f30] p-3"><FileText className="text-cyan-300" size={19} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{fileName}</p><p className="mt-1 text-xs text-slate-500">{(fileSize / 1024 / 1024).toFixed(2)} MB {uploadState && `· ${uploadState}`}</p></div><button onClick={removeDocument} disabled={loading} aria-label="Remove document" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X size={16} /></button></div>}</div>{results.length > 0 && <div className="rounded-2xl border border-[#263348] bg-[#0f1726]"><div className="border-b border-[#263348] p-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-cyan-300">Analysis results</p><h2 className="mt-2 text-lg font-semibold">Document review</h2></div><div className="p-5"><div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center"><Donut value={average} /><div><p className="text-sm font-semibold">{average}% AI-likelihood estimate</p><p className="mt-1 text-sm text-slate-400">{100 - average}% remaining human-like writing estimate</p><p className="mt-3 text-xs leading-5 text-slate-500">{results.length} pages · {analyzedWords.toLocaleString()} words reviewed. This is a writing-pattern estimate, not proof of authorship.</p></div></div></div></div>}</div><aside className="space-y-5">{results.length > 0 ? <div className="rounded-2xl border border-[#263348] bg-[#0f1726]"><div className="border-b border-[#263348] p-5"><h2 className="text-sm font-semibold">Page-wise breakdown</h2><p className="mt-1 text-xs text-slate-500">Select a page to review the available details.</p></div><div className="divide-y divide-[#263348]">{results.map((page, index) => <div key={page.page}><button onClick={() => setResults(results.map((item, itemIndex) => itemIndex === index ? { ...item, open: !item.open } : item))} className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[.025]"><span className="grid size-7 place-items-center rounded-lg bg-[#151f30] text-xs text-slate-300">{page.page}</span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2 text-xs"><span className="text-slate-400">Page {page.page}</span><span className={page.error ? "text-[#f45b67]" : "text-white"}>{page.error ? "Unavailable" : `${page.aiLikelihood}% AI`}</span></div>{!page.error && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#263348]"><div className="h-full rounded-full bg-[#f45b67]" style={{ width: `${page.aiLikelihood}%` }} /></div>}</div>{page.open ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}</button>{page.open && <div className="border-t border-[#263348] bg-[#151f30]/50 px-4 py-3 text-xs leading-5 text-slate-400">{page.error ? page.error : <><p>{page.summary}</p>{page.signals.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-4">{page.signals.map((signal) => <li key={signal}>{signal}</li>)}</ul>}</>}</div>}</div>)}</div></div> : <div className="rounded-2xl border border-[#263348] bg-[#0f1726] p-5"><CircleGauge className="text-cyan-300" size={22} /><h2 className="mt-4 text-sm font-semibold">Page-by-page review</h2><p className="mt-2 text-xs leading-5 text-slate-500">Choose a document to see a real score meter and an expandable breakdown for each extracted page.</p></div>}<div className="rounded-2xl border border-amber-400/20 bg-amber-400/[.05] p-5"><p className="text-sm font-medium text-amber-100">Responsible review</p><p className="mt-2 text-xs leading-5 text-amber-100/65">Writing analysis can be wrong. Review the page details and use the score as one signal, not an authorship decision.</p></div></aside></div>}
      {error && <p role="alert" className="mt-5 rounded-xl border border-[#f45b67]/30 bg-[#f45b67]/10 px-4 py-3 text-sm text-rose-200">{error}</p>}</section>
    </div>
  </div></main>;
}
