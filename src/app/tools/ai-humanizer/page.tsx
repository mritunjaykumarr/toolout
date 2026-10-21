"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, LoaderCircle, Sparkles, Trash2, WandSparkles } from "lucide-react";
import { trackToolEvent } from "@/lib/toolAnalytics";

const tones = ["Natural", "Professional", "Warm", "Concise"];

export default function AiHumanizerPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [tone, setTone] = useState("Natural");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const wordCount = useMemo(() => (text.trim().match(/\S+/g) || []).length, [text]);

  const revise = async () => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError("");
    trackToolEvent("tool_processing_started", "ai-humanizer");
    try {
      const response = await fetch("/api/humanize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, tone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The text could not be revised.");
      setResult(data.result);
      trackToolEvent("tool_processing_completed", "ai-humanizer");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The text could not be revised.");
      trackToolEvent("tool_processing_failed", "ai-humanizer");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setError("Copy failed. Please select the text and copy it manually."); }
  };

  return <div className="tool-screen ai-humanizer-page">
    <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400"><Link href="/#tool-directory" className="flex items-center gap-1 hover:text-white"><ArrowLeft className="size-3.5" />All tools</Link><span>/</span><span className="text-zinc-200">Natural Writing Editor</span></div>
    <header className="max-w-3xl mb-8">
      <span className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300"><Sparkles className="size-3.5" />OpenRouter-powered revision</span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Make a draft sound more like you.</h1>
      <p className="mt-3 text-sm leading-6 text-zinc-400">Refine awkward or repetitive drafts into clear, natural writing while retaining your meaning and facts. Review every edit before you publish or submit it.</p>
    </header>

    <div className="mb-5 flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Tone</span>{tones.map((option) => <button key={option} type="button" onClick={() => setTone(option)} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${tone === option ? "border-sky-400/50 bg-sky-400/15 text-sky-200" : "border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"}`}>{option}</button>)}</div>

    <div className="grid gap-5 lg:grid-cols-2">
      <section className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/70">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><h2 className="text-sm font-semibold text-white">Your draft</h2><p className="mt-0.5 text-xs text-zinc-500">Paste up to 12,000 characters.</p></div><button type="button" onClick={() => { setText(""); setResult(""); setError(""); }} className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"><Trash2 className="size-3.5" />Clear</button></div>
        <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste the text you want to improve..." className="min-h-[360px] w-full resize-y bg-transparent p-4 text-sm leading-7 text-zinc-100 outline-none placeholder:text-zinc-600" />
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3"><span className="text-xs text-zinc-500">{wordCount.toLocaleString()} words · {text.length.toLocaleString()}/12,000 characters</span><button type="button" onClick={revise} disabled={!text.trim() || loading} className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50">{loading ? <LoaderCircle className="size-4 animate-spin" /> : <WandSparkles className="size-4" />}{loading ? "Revising…" : "Revise writing"}</button></div>
      </section>

      <section className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/70">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><h2 className="text-sm font-semibold text-white">Revised version</h2><p className="mt-0.5 text-xs text-zinc-500">Read it and make it your own.</p></div><button type="button" onClick={copy} disabled={!result} className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10 disabled:opacity-40">{copied ? <Check className="size-3.5 text-emerald-300" /> : <Copy className="size-3.5" />}{copied ? "Copied" : "Copy"}</button></div>
        <div className="min-h-[427px] whitespace-pre-wrap p-4 text-sm leading-7 text-zinc-200">{result || <span className="text-zinc-600">Your revision will appear here.</span>}</div>
      </section>
    </div>
    {error && <p role="alert" className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}
    <aside className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-5 text-amber-100/80"><strong className="text-amber-200">Use responsibly.</strong> This editor improves expression; it does not verify accuracy, replace your judgment, or guarantee that a text will be classified as human-written. Do not submit work that misrepresents authorship or violates your school, workplace, or platform rules.</aside>
  </div>;
}
