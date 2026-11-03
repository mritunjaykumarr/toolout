"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, ChevronUp, CircleGauge, Copy, FileText, Loader2, ScanSearch, ShieldCheck, SlidersHorizontal, Upload, WandSparkles, X } from "lucide-react";
import { trackToolEvent } from "@/lib/toolAnalytics";

type Mode = "humanize" | "check";
type Analysis = { aiLikelihood: number; humanLike: number; summary: string; signals: string[]; words: number };
type PageResult = Analysis & { page: number; error?: string; open?: boolean };
const LIMIT = 12_000;
const MAX_FILE = 25 * 1024 * 1024;
const LEVELS = Array.from({ length: 10 }, (_, i) => i + 1);

function Ring({ value }: { value: number }) {
  const color = value >= 60 ? "#fb7185" : value >= 30 ? "#fbbf24" : "#2dd4bf";
  return <div className="relative grid size-32 place-items-center rounded-full border border-white/10 bg-[#101010] shadow-[0_0_36px_-12px_var(--score)]" style={{ "--score": color, background: `radial-gradient(circle at center, #151515 0 54%, transparent 55%), conic-gradient(${color} ${value}%, #2b2b2b ${value}% 100%)` } as CSSProperties}><div className="grid size-[94px] place-items-center rounded-full border border-white/5 bg-[#151515] text-center"><strong className="text-3xl text-white">{value}%</strong><span className="text-[9px] font-semibold uppercase tracking-[.16em] text-zinc-500">AI estimate</span></div><span className="absolute -bottom-1 rounded-full border border-white/10 bg-zinc-900 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">Pattern score</span></div>;
}

function docxSections(text: string) {
  const parts: string[] = []; let current = "";
  for (const paragraph of text.split(/\f|\n{2,}/).filter(Boolean)) {
    if (current && current.length + paragraph.length > 3500) { parts.push(current.trim()); current = ""; }
    current += `${paragraph}\n\n`;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

export default function AiHumanizerPage() {
  const [mode, setMode] = useState<Mode | string>("humanize");
  const [level, setLevel] = useState(8);
  const [model, setModel] = useState("Ghost 5.2 Mini");
  const [text, setText] = useState("");
  const [humanized, setHumanized] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [checking, setChecking] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [uploadState, setUploadState] = useState("");
  const [pages, setPages] = useState<PageResult[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const words = useMemo(() => (text.trim().match(/\S+/g) || []).length, [text]);
  const successful = useMemo(() => pages.filter((page) => !page.error), [pages]);
  const docScore = useMemo(() => successful.length ? Math.round(successful.reduce((total, page) => total + page.aiLikelihood, 0) / successful.length) : 0, [successful]);
  const docWords = useMemo(() => successful.reduce((total, page) => total + page.words, 0), [successful]);

  const checkChunk = async (value: string): Promise<Analysis> => {
    const response = await fetch("/api/ai-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to check this text.");
    return data;
  };
  const analyze = async (value: string) => {
    let rest = value.trim(); const chunks: string[] = [];
    while (rest.length > LIMIT) { const point = Math.max(rest.lastIndexOf(" ", LIMIT), rest.lastIndexOf("\n", LIMIT)); const at = point > 0 ? point : LIMIT; chunks.push(rest.slice(0, at)); rest = rest.slice(at).trim(); }
    if (rest) chunks.push(rest);
    const results = await Promise.all(chunks.map(checkChunk));
    const totalWords = results.reduce((sum, result) => sum + result.words, 0);
    const aiLikelihood = Math.round(results.reduce((sum, result) => sum + result.aiLikelihood * result.words, 0) / Math.max(1, totalWords));
    return { aiLikelihood, humanLike: 100 - aiLikelihood, words: totalWords, summary: results.length === 1 ? results[0].summary : `Combined estimate across ${results.length} sections.`, signals: results.flatMap((result) => result.signals).slice(0, 4) };
  };
  const checkText = async () => {
    if (!text.trim() || checking) return;
    setChecking(true); setError(""); setAnalysis(null);
    try { setAnalysis(await analyze(text)); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to check this text."); } finally { setChecking(false); }
  };
  const humanize = async () => {
    if (!text.trim() || loading) return;
    if (text.length > LIMIT) return setError(`Keep the text under ${LIMIT.toLocaleString()} characters.`);
    setLoading(true); setError(""); setHumanized(""); trackToolEvent("tool_processing_started", "ai-humanizer");
    try {
      const response = await fetch("/api/humanize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, tone: level > 6 ? "Natural" : "Professional", model, level }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Unable to humanize this text.");
      setHumanized(data.result); trackToolEvent("tool_processing_completed", "ai-humanizer");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to humanize this text."); trackToolEvent("tool_processing_failed", "ai-humanizer"); } finally { setLoading(false); }
  };
  const removeMarkdown = () => { setText((value) => value.replace(/^#{1,6}\s+/gm, "").replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/\`([^\`]+)\`/g, "$1").replace(/^[-*+]\s+/gm, "")); setAnalysis(null); };
  const chooseFile = async (file?: File) => {
    if (!file || loading) return;
    setError(""); setPages([]); setFileName(""); setUploadState("");
    if (!/\.(pdf|docx)$/i.test(file.name)) return setError("Choose a PDF or DOCX document.");
    if (file.size > MAX_FILE) return setError("Keep the document under 25 MB.");
    setLoading(true); setFileName(file.name); setFileSize(file.size); setUploadState("Preparing document...");
    try {
      const body = new FormData(); body.append("file", file);
      const stored = await fetch("/api/document-upload", { method: "POST", body });
      const storedData = await stored.json(); if (!stored.ok) throw new Error(storedData.error || "Unable to upload document.");
      const buffer = await file.arrayBuffer(); const textPages: string[] = [];
      if (file.name.toLowerCase().endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist"); pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const pdf = await pdfjs.getDocument({ data: buffer }).promise;
        for (let number = 1; number <= pdf.numPages; number += 1) { const content = await (await pdf.getPage(number)).getTextContent(); textPages.push(content.items.map((item) => "str" in item ? item.str : "").join(" ").trim()); }
      } else { const mammoth = await import("mammoth"); textPages.push(...docxSections((await mammoth.extractRawText({ arrayBuffer: buffer })).value)); }
      if (!textPages.some(Boolean)) throw new Error("No selectable text was found. Scan-based PDFs need OCR before they can be reviewed.");
      const next: PageResult[] = [];
      for (let index = 0; index < textPages.length; index += 1) {
        setUploadState(`Checking page ${index + 1} of ${textPages.length}...`);
        const pageText = textPages[index];
        if (!pageText) next.push({ page: index + 1, aiLikelihood: 0, humanLike: 0, words: 0, summary: "", signals: [], error: "No selectable text on this page. Run OCR and upload again." });
        else { try { next.push({ ...(await analyze(pageText)), page: index + 1, open: index === 0 }); } catch (reason) { next.push({ page: index + 1, aiLikelihood: 0, humanLike: 0, words: 0, summary: "", signals: [], error: reason instanceof Error ? reason.message : "Analysis failed.", open: index === 0 }); } }
        setPages([...next]);
      }
      const failed = next.filter((page) => page.error).length;
      setUploadState(failed ? `${next.length - failed}/${next.length} pages analyzed; ${failed} need attention.` : "Analysis complete.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to process document."); setUploadState(""); } finally { setLoading(false); }
  };
  const clear = () => { setText(""); setAnalysis(null); setHumanized(""); setError(""); };
  const clearFile = () => { setFileName(""); setFileSize(0); setUploadState(""); setPages([]); setError(""); if (fileInput.current) fileInput.current.value = ""; };
  const copy = async () => { if (!humanized) return; await navigator.clipboard.writeText(humanized); setCopied(true); window.setTimeout(() => setCopied(false), 1800); };

  if (mode === "check") return <main className="min-h-screen bg-[#0e0e0f] text-zinc-100"><div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8"><Link href="/#tool-directory" className="mb-5 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14} />All tools</Link><nav className="mb-5 flex gap-2 border-b border-zinc-800 pb-4"><button onClick={() => setMode("humanize")} className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-white"><WandSparkles className="mr-2 inline" size={15} />Humanizer</button><button className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium"><ShieldCheck className="mr-2 inline" size={15} />AI Checker</button></nav><section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"><div className="space-y-5"><div onDrop={(event) => { event.preventDefault(); void chooseFile(event.dataTransfer.files[0]); }} onDragOver={(event) => event.preventDefault()} className="rounded-xl border border-dashed border-zinc-700 bg-[#151515] p-7"><input ref={fileInput} type="file" accept=".pdf,.docx" hidden onChange={(event) => void chooseFile(event.target.files?.[0])} /><Upload className="mb-4 text-zinc-400" size={24} /><h2 className="text-xl font-semibold">Check a document page by page</h2><p className="mt-2 text-sm text-zinc-500">Upload a PDF or DOCX. ToolOut checks extractable text page by page.</p><button onClick={() => fileInput.current?.click()} disabled={loading} className="mt-5 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-900">Browse files</button>{fileName && <div className="mt-5 flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3"><FileText size={18} /><div className="min-w-0 flex-1"><p className="truncate text-sm">{fileName}</p><p className="mt-1 text-xs text-zinc-500">{(fileSize / 1024 / 1024).toFixed(2)} MB Â· {uploadState}</p></div><button onClick={clearFile}><X size={17} /></button></div>}</div>{pages.length > 0 && <div className="rounded-xl border border-zinc-800 bg-[#151515] p-6"><p className="text-xs font-semibold uppercase tracking-[.16em] text-zinc-500">Document estimate</p><div className="mt-5 flex items-center gap-6"><Ring value={docScore} /><div><p className="text-xl font-semibold">{docScore}% AI-likelihood estimate</p><p className="mt-1 text-sm text-zinc-500">{successful.length} of {pages.length} pages Â· {docWords.toLocaleString()} words reviewed</p><p className="mt-3 text-xs text-zinc-600">Pattern estimate only; not proof of authorship.</p></div></div></div>}</div><aside className="overflow-hidden rounded-xl border border-zinc-800 bg-[#151515]"><div className="border-b border-zinc-800 p-5"><h2 className="font-semibold">Page breakdown</h2><p className="mt-1 text-xs text-zinc-500">Open a page to review its signals.</p></div><div className="max-h-[620px] divide-y divide-zinc-800 overflow-y-auto">{pages.length ? pages.map((page, index) => <div key={page.page}><button onClick={() => setPages((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, open: !item.open } : item))} className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[.025]"><span className="grid size-7 place-items-center rounded-md bg-zinc-800 text-xs">{page.page}</span><span className="flex-1 text-sm text-zinc-400">Page {page.page}</span><span className={page.error ? "text-xs text-rose-300" : "text-sm font-semibold"}>{page.error ? "Needs review" : `${page.aiLikelihood}% AI`}</span>{page.open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>{page.open && <div className="border-t border-zinc-800 px-4 py-3 text-xs leading-5 text-zinc-400">{page.error || <><p>{page.summary}</p><ul className="mt-2 list-disc space-y-1 pl-4">{page.signals.map((signal) => <li key={signal}>{signal}</li>)}</ul></>}</div>}</div>) : <p className="p-5 text-sm text-zinc-600">No document selected.</p>}</div></aside></section>{error && <p role="alert" className="mt-5 rounded-lg border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}</div></main>;

  return <main className="min-h-screen bg-[#0e0e0f] text-zinc-100"><div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
    <Link href="/#tool-directory" className="mb-5 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={14} />All tools</Link>
    <nav className="mb-5 flex gap-2 border-b border-zinc-800 pb-4"><button onClick={() => setMode("humanize")} className={`rounded-lg px-3 py-2 text-sm font-medium ${mode === "humanize" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"}`}><WandSparkles className="mr-2 inline" size={15} />Humanizer</button><button onClick={() => setMode("check")} className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 hover:text-white"><ShieldCheck className="mr-2 inline" size={15} />AI Checker</button></nav>
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Free AI Text Humanizer &amp; Content Analyzer</h1>
      <p className="mt-2 text-sm text-zinc-400">Transform AI-generated drafts into natural, human-sounding text and evaluate content structure.</p>
    </div>
    {mode === "humanize" ? <section className="overflow-hidden rounded-xl border border-zinc-700 bg-[#151515] shadow-2xl shadow-black/20">
      <div className="grid gap-4 border-b border-zinc-800 px-5 py-4 md:grid-cols-[auto_1fr] md:items-center"><div className="flex items-center gap-4"><span className="text-sm text-zinc-400">Level</span><div className="flex rounded-lg bg-zinc-800 p-1">{LEVELS.map((item) => <button key={item} onClick={() => setLevel(item)} className={`grid size-8 place-items-center rounded-md text-sm font-semibold ${level === item ? "bg-black text-white shadow" : "text-zinc-400 hover:text-white"}`}>{item}</button>)}</div></div><p className="text-sm text-zinc-500">{level >= 8 ? "Heavy rewrite with maximum variation" : level >= 5 ? "Balanced rewrite with natural variation" : "Light rewrite that preserves the original phrasing"}</p></div>
      <div className="flex flex-wrap items-center gap-3 border-b border-zinc-800 px-5 py-3"><span className="text-sm text-zinc-400">Model</span><div className="inline-flex rounded-lg bg-zinc-800 p-1"><button onClick={() => setModel("Ghost 5.2 Mini")} className={`rounded-md px-3 py-1.5 text-sm ${model === "Ghost 5.2 Mini" ? "bg-zinc-700 text-white" : "text-zinc-500"}`}>Ghost 5.2 Mini</button><button onClick={() => setModel("Ghost 5.2 Pro")} className={`rounded-md px-3 py-1.5 text-sm ${model === "Ghost 5.2 Pro" ? "bg-zinc-700 text-white" : "text-zinc-500"}`}>Ghost 5.2 Pro</button><button className="flex items-center gap-1 px-3 text-sm text-zinc-500">Legacy <ChevronDown size={14} /></button></div></div>
      <div className="p-5 sm:p-7">
        <textarea value={text} onChange={(event) => { setText(event.target.value); setAnalysis(null); }} placeholder="Paste the text you want to humanize..." className="min-h-[330px] w-full resize-y bg-transparent text-[16px] leading-7 text-zinc-100 outline-none placeholder:text-zinc-600" />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-700 bg-[#191919] px-4 py-3 text-sm"><span className="flex items-center gap-2 text-zinc-400"><ShieldCheck size={16} />Markdown formatting can raise AI detection scores.</span><button onClick={removeMarkdown} className="rounded-md bg-black px-3 py-2 text-xs font-semibold hover:bg-zinc-900">Tx Remove Markdown</button></div>
        {analysis && <div className="mt-3 flex flex-wrap gap-3 text-sm"><span className="text-zinc-500">Pasted-text estimate</span><span className="font-semibold text-rose-300">{analysis.aiLikelihood}% AI</span><span className="font-semibold text-emerald-300">{analysis.humanLike}% human-like</span><span className="text-zinc-500">{analysis.summary}</span></div>}
      </div>
      <div className="border-t border-zinc-800 px-5 py-5 sm:px-7"><div className="flex flex-wrap justify-between gap-4 text-sm text-zinc-500"><div className="flex gap-4"><span>{words.toLocaleString()} words</span><button onClick={clear} className="hover:text-white"><X className="mr-1 inline" size={14} />Clear</button></div><div className="hidden gap-4 lg:flex"><span>âœ§ Limited daily humanizations</span><span>â—Œ Limited daily scans</span><span>â—· resets daily</span></div></div><div className="mt-5 flex gap-3"><button onClick={checkText} disabled={!text.trim() || checking} className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-3 text-sm font-semibold hover:border-zinc-500 disabled:opacity-40">{checking ? <Loader2 className="animate-spin" size={17} /> : <ScanSearch size={17} />}Check for AI</button><button onClick={humanize} disabled={!text.trim() || loading} className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-900 hover:bg-white disabled:opacity-40">{loading ? <Loader2 className="animate-spin" size={17} /> : <WandSparkles size={17} />}{loading ? "Humanizing..." : "Humanize"}</button></div></div>
      <button onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-center gap-2 border-t border-zinc-800 py-4 text-sm text-zinc-500 hover:text-white"><SlidersHorizontal size={15} />Advanced Settings <ChevronDown className={advancedOpen ? "rotate-180" : ""} size={15} /></button>
      {advancedOpen && <div className="grid gap-4 border-t border-zinc-800 bg-black/20 px-5 py-5 text-sm sm:grid-cols-3 sm:px-7"><label className="grid gap-2 text-zinc-400">Preserve formatting <select className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"><option>Keep paragraphs</option><option>Plain text only</option></select></label><label className="grid gap-2 text-zinc-400">Output length <select className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"><option>Match original</option><option>More concise</option><option>More detailed</option></select></label><label className="grid gap-2 text-zinc-400">Writing style <select className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-white"><option>Natural</option><option>Professional</option><option>Conversational</option></select></label></div>}
    </section> : <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"><div className="space-y-5"><div onDrop={(event) => { event.preventDefault(); void chooseFile(event.dataTransfer.files[0]); }} onDragOver={(event) => event.preventDefault()} className="rounded-xl border border-dashed border-zinc-700 bg-[#151515] p-7"><input ref={fileInput} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden onChange={(event) => void chooseFile(event.target.files?.[0])} /><Upload className="mb-4 text-zinc-400" size={24} /><h2 className="text-xl font-semibold">Check a document page by page</h2><p className="mt-2 text-sm leading-6 text-zinc-500">Upload a PDF or DOCX. ToolOut checks extractable text page by page.</p><button onClick={() => fileInput.current?.click()} disabled={loading} className="mt-5 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-900 disabled:opacity-40">Browse files</button>{fileName && <div className="mt-5 flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3"><FileText size={18} /><div className="min-w-0 flex-1"><p className="truncate text-sm">{fileName}</p><p className="mt-1 text-xs text-zinc-500">{(fileSize / 1024 / 1024).toFixed(2)} MB · {uploadState}</p></div><button onClick={clearFile}><X size={17} className="text-zinc-500" /></button></div>}</div>{pages.length > 0 && <div className="rounded-xl border border-zinc-800 bg-[#151515] p-6"><p className="text-xs font-semibold uppercase tracking-[.16em] text-zinc-500">Document estimate</p><div className="mt-4 flex items-center gap-5"><Ring value={docScore} /><div><p className="text-lg font-semibold">{docScore}% AI-likelihood estimate</p><p className="mt-1 text-sm text-zinc-500">{successful.length} of {pages.length} pages · {docWords.toLocaleString()} words reviewed</p><p className="mt-3 text-xs text-zinc-600">Writing-pattern estimate, not proof of authorship.</p></div></div></div>}</div><aside className="overflow-hidden rounded-xl border border-zinc-800 bg-[#151515]"><div className="border-b border-zinc-800 p-5"><h2 className="font-semibold">Page breakdown</h2><p className="mt-1 text-xs text-zinc-500">Open a page to review it.</p></div><div className="max-h-[620px] divide-y divide-zinc-800 overflow-y-auto">{pages.length ? pages.map((page, index) => <div key={page.page}><button onClick={() => setPages((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, open: !item.open } : item))} className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[.025]"><span className="grid size-7 place-items-center rounded-md bg-zinc-800 text-xs">{page.page}</span><span className="flex-1 text-sm text-zinc-400">Page {page.page}</span><span className={page.error ? "text-xs text-rose-300" : "text-sm font-semibold"}>{page.error ? "Needs review" : `${page.aiLikelihood}% AI`}</span>{page.open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>{page.open && <div className="border-t border-zinc-800 bg-zinc-900/30 px-4 py-3 text-xs leading-5 text-zinc-400">{page.error || <><p>{page.summary}</p><ul className="mt-2 list-disc space-y-1 pl-4">{page.signals.map((signal) => <li key={signal}>{signal}</li>)}</ul></>}</div>}</div>) : <div className="p-5 text-sm text-zinc-600">No document selected.</div>}</div></aside></section>}
    {humanized && <section className="mt-5 rounded-xl border border-zinc-800 bg-[#151515] p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-zinc-500">Humanized result</p><h2 className="mt-1 text-lg font-semibold">Review before using</h2></div><button onClick={copy} className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm">{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy"}</button></div><p className="mt-5 whitespace-pre-wrap text-[15px] leading-7 text-zinc-300">{humanized}</p></section>}
    {error && <p role="alert" className="mt-5 rounded-lg border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
  </div></main>;
}



