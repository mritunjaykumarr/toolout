'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Loader2,
  ScanSearch,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  WandSparkles,
  X,
  AlertCircle,
} from 'lucide-react';
import { ToolShell, ModeTabs } from '@/components/tool-shell';
import { trackToolEvent } from '@/lib/toolAnalytics';

type Mode = 'humanize' | 'check';
type Analysis = {
  aiLikelihood: number;
  humanLike: number;
  summary: string;
  signals: string[];
  words: number;
};
type PageResult = Analysis & { page: number; error?: string; open?: boolean };

const LIMIT = 12_000;
const MAX_FILE = 25 * 1024 * 1024;
const LEVELS = Array.from({ length: 10 }, (_, i) => i + 1);

function ScoreRing({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const strokeToken =
    clamped >= 60
      ? 'var(--danger)'
      : clamped >= 30
      ? 'var(--warning)'
      : 'var(--success)';

  return (
    <div className="relative flex flex-col items-center shrink-0">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg
          className="w-full h-full -rotate-90"
          viewBox="0 0 120 120"
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="var(--surface)"
            stroke="var(--border-soft)"
            strokeWidth="10"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeToken}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <strong className="text-2xl font-bold font-mono text-[var(--text)] leading-none">
            {clamped}%
          </strong>
          <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-3)]">
            AI score
          </span>
        </div>
      </div>
      <span className="mt-2 rounded-lg border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-2)]">
        Pattern estimate
      </span>
    </div>
  );
}

function docxSections(text: string) {
  const parts: string[] = [];
  let current = '';
  for (const paragraph of text.split(/\f|\n{2,}/).filter(Boolean)) {
    if (current && current.length + paragraph.length > 3500) {
      parts.push(current.trim());
      current = '';
    }
    current += `${paragraph}\n\n`;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

export default function AiHumanizerPage() {
  const [mode, setMode] = useState<Mode>('humanize');
  const [level, setLevel] = useState(8);
  const [model, setModel] = useState('Ghost 5.2 Mini');
  const [text, setText] = useState('');
  const [humanized, setHumanized] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [checking, setChecking] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [preserveFormatting, setPreserveFormatting] = useState('Keep paragraphs');
  const [outputLength, setOutputLength] = useState('Match original');
  const [writingStyle, setWritingStyle] = useState('Auto (by level)');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [uploadState, setUploadState] = useState('');
  const [pages, setPages] = useState<PageResult[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  const words = useMemo(
    () => (text.trim().match(/\S+/g) || []).length,
    [text]
  );
  const successful = useMemo(
    () => pages.filter((page) => !page.error),
    [pages]
  );
  const docScore = useMemo(
    () =>
      successful.length
        ? Math.round(
            successful.reduce((total, page) => total + page.aiLikelihood, 0) /
              successful.length
          )
        : 0,
    [successful]
  );
  const docWords = useMemo(
    () => successful.reduce((total, page) => total + page.words, 0),
    [successful]
  );

  const checkChunk = async (value: string): Promise<Analysis> => {
    const response = await fetch('/api/ai-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: value }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Unable to check this text.');
    }
    return data;
  };

  const analyze = async (value: string) => {
    let rest = value.trim();
    const chunks: string[] = [];
    while (rest.length > LIMIT) {
      const point = Math.max(
        rest.lastIndexOf(' ', LIMIT),
        rest.lastIndexOf('\n', LIMIT)
      );
      const at = point > 0 ? point : LIMIT;
      chunks.push(rest.slice(0, at));
      rest = rest.slice(at).trim();
    }
    if (rest) chunks.push(rest);

    const results = await Promise.all(chunks.map(checkChunk));
    const totalWords = results.reduce((sum, result) => sum + result.words, 0);
    const aiLikelihood = Math.round(
      results.reduce(
        (sum, result) => sum + result.aiLikelihood * result.words,
        0
      ) / Math.max(1, totalWords)
    );
    return {
      aiLikelihood,
      humanLike: 100 - aiLikelihood,
      words: totalWords,
      summary:
        results.length === 1
          ? results[0].summary
          : `Combined estimate across ${results.length} sections.`,
      signals: results.flatMap((result) => result.signals).slice(0, 4),
    };
  };

  const checkText = async () => {
    if (!text.trim() || checking) return;
    setChecking(true);
    setError('');
    setAnalysis(null);
    try {
      setAnalysis(await analyze(text));
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Unable to check this text.'
      );
    } finally {
      setChecking(false);
    }
  };

  const humanize = async () => {
    if (!text.trim() || loading) return;
    if (text.length > LIMIT) {
      setError(`Keep the text under ${LIMIT.toLocaleString()} characters.`);
      return;
    }
    setLoading(true);
    setError('');
    setHumanized('');
    trackToolEvent('tool_processing_started', 'ai-humanizer');

    const resolvedTone =
      writingStyle === 'Auto (by level)'
        ? level > 6
          ? 'Natural'
          : 'Professional'
        : writingStyle;

    try {
      const response = await fetch('/api/humanize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          tone: resolvedTone,
          model,
          level,
          preserveFormatting,
          outputLength,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to humanize this text.');
      }
      setHumanized(data.result);
      trackToolEvent('tool_processing_completed', 'ai-humanizer');
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Unable to humanize this text.'
      );
      trackToolEvent('tool_processing_failed', 'ai-humanizer');
    } finally {
      setLoading(false);
    }
  };

  const removeMarkdown = () => {
    setText((value) =>
      value
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/(\*\*|__)(.*?)\1/g, '$2')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/^[-*+]\s+/gm, '')
    );
    setAnalysis(null);
  };

  const chooseFile = async (file?: File) => {
    if (!file || loading) return;
    setError('');
    setPages([]);
    setFileName('');
    setUploadState('');
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError('Choose a PDF or DOCX document.');
      return;
    }
    if (file.size > MAX_FILE) {
      setError('Keep the document under 25 MB.');
      return;
    }
    setLoading(true);
    setFileName(file.name);
    setFileSize(file.size);
    setUploadState('Preparing document...');
    try {
      const body = new FormData();
      body.append('file', file);
      const stored = await fetch('/api/document-upload', {
        method: 'POST',
        body,
      });
      const storedData = await stored.json();
      if (!stored.ok) {
        throw new Error(storedData.error || 'Unable to upload document.');
      }

      const buffer = await file.arrayBuffer();
      const textPages: string[] = [];
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const pdf = await pdfjs.getDocument({ data: buffer }).promise;
        for (let number = 1; number <= pdf.numPages; number += 1) {
          const content = await (await pdf.getPage(number)).getTextContent();
          textPages.push(
            content.items
              .map((item) => ('str' in item ? item.str : ''))
              .join(' ')
              .trim()
          );
        }
      } else {
        const mammoth = await import('mammoth');
        textPages.push(
          ...docxSections(
            (await mammoth.extractRawText({ arrayBuffer: buffer })).value
          )
        );
      }

      if (!textPages.some(Boolean)) {
        throw new Error(
          'No selectable text was found. Scan-based PDFs need OCR before they can be reviewed.'
        );
      }

      const next: PageResult[] = [];
      for (let index = 0; index < textPages.length; index += 1) {
        setUploadState(`Checking page ${index + 1} of ${textPages.length}...`);
        const pageText = textPages[index];
        if (!pageText) {
          next.push({
            page: index + 1,
            aiLikelihood: 0,
            humanLike: 0,
            words: 0,
            summary: '',
            signals: [],
            error:
              'No selectable text on this page. Run OCR and upload again.',
          });
        } else {
          try {
            next.push({
              ...(await analyze(pageText)),
              page: index + 1,
              open: index === 0,
            });
          } catch (reason) {
            next.push({
              page: index + 1,
              aiLikelihood: 0,
              humanLike: 0,
              words: 0,
              summary: '',
              signals: [],
              error:
                reason instanceof Error ? reason.message : 'Analysis failed.',
              open: index === 0,
            });
          }
        }
        setPages([...next]);
      }

      const failed = next.filter((page) => page.error).length;
      setUploadState(
        failed
          ? `${next.length - failed}/${next.length} pages analyzed; ${failed} need attention.`
          : 'Analysis complete.'
      );
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Unable to process document.'
      );
      setUploadState('');
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setText('');
    setAnalysis(null);
    setHumanized('');
    setError('');
  };

  const clearFile = () => {
    setFileName('');
    setFileSize(0);
    setUploadState('');
    setPages([]);
    setError('');
    if (fileInput.current) fileInput.current.value = '';
  };

  const copy = async () => {
    if (!humanized) return;
    await navigator.clipboard.writeText(humanized);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Text', href: '/tools' },
        { label: 'AI Text Humanizer' },
      ]}
      eyebrow="TEXT TOOL · EDITORIAL REWRITER"
      title="AI Text Humanizer & Analyzer."
      italicTitleWord="Humanizer"
      description="Rewrite AI-assisted drafts into clearer, natural prose while preserving your meaning, or audit PDF and DOCX documents page by page."
      processingMode="hybrid"
      trustItems={['No account required', 'Session-only handling', 'Free daily quota']}
      modeTabs={
        <ModeTabs
          activeTab={mode}
          onChange={(id) => {
            setMode(id as Mode);
            setError('');
          }}
          tabs={[
            {
              id: 'humanize',
              label: 'Humanizer',
              icon: <WandSparkles className="w-4 h-4" aria-hidden="true" />,
            },
            {
              id: 'check',
              label: 'AI Checker',
              icon: <ShieldCheck className="w-4 h-4" aria-hidden="true" />,
            },
          ]}
          helperText="Extracts PDF/DOCX in browser · Rewrites & scores via API"
        />
      }
      workspace={
        <div className="space-y-5">
          {mode === 'humanize' ? (
            <>
              <div className="editorial-framed-workspace">
                {/* Level & Model Toolbar */}
                <div className="border-b-[1.5px] border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 py-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-2)]">
                        Rewrite Level
                      </span>
                      <div
                        role="group"
                        aria-label="Rewriting intensity level"
                        className="inline-flex flex-wrap rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] p-1 gap-1"
                      >
                        {LEVELS.map((item) => {
                          const active = level === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setLevel(item)}
                              aria-pressed={active}
                              className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[var(--text)] text-[var(--bg)] shadow-[2px_2px_0_var(--shadow-hard)]'
                                  : 'text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface)]'
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <span className="text-xs font-medium text-[var(--text-2)]">
                      {level >= 8
                        ? 'Heavy rewrite with maximum variation'
                        : level >= 5
                        ? 'Balanced rewrite with natural variation'
                        : 'Light rewrite preserving original phrasing'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-soft)]">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-2)]">
                      Writing Profile
                    </span>
                    <div className="inline-flex rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] p-1 gap-1">
                      {['Ghost 5.2 Mini', 'Ghost 5.2 Pro'].map((option) => {
                        const active = model === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setModel(option)}
                            aria-pressed={active}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]'
                                : 'text-[var(--text-2)] hover:text-[var(--text)]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Editor Body */}
                <div className="p-4 sm:p-6 bg-[var(--input)]">
                  <textarea
                    value={text}
                    onChange={(event) => {
                      setText(event.target.value);
                      setAnalysis(null);
                    }}
                    aria-label="Text to humanize or analyze"
                    placeholder="Paste the text you want to rewrite or check..."
                    className="min-h-[300px] w-full resize-y bg-transparent text-[15px] leading-7 text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none border-0"
                  />

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-[var(--border-soft)] bg-[var(--surface-2)] px-4 py-3 text-xs">
                    <span className="flex items-center gap-2 text-[var(--text-2)] font-medium">
                      <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                      <span>Markdown formatting can raise pattern-repetition scores.</span>
                    </span>
                    <button
                      type="button"
                      onClick={removeMarkdown}
                      className="editorial-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Remove Markdown
                    </button>
                  </div>

                  {analysis && (
                    <div
                      aria-live="polite"
                      className="mt-4 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-wrap items-center gap-3 text-sm"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-3)]">
                        Pasted-text estimate:
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[var(--danger-soft)] text-[var(--danger)] font-mono text-xs font-bold">
                        {analysis.aiLikelihood}% AI
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[var(--success-soft)] text-[var(--success)] font-mono text-xs font-bold">
                        {analysis.humanLike}% human-like
                      </span>
                      <span className="text-xs text-[var(--text-2)]">
                        {analysis.summary}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                <div className="border-t-[1.5px] border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-2)]">
                    <div className="flex items-center gap-4">
                      <span className="font-mono font-semibold text-[var(--text)]">
                        {words.toLocaleString()} words · {text.length.toLocaleString()} / {LIMIT.toLocaleString()} chars
                      </span>
                      {text && (
                        <button
                          type="button"
                          onClick={clear}
                          className="theme-link inline-flex items-center gap-1 text-xs font-semibold cursor-pointer bg-transparent border-0 p-0"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                    <span className="text-xs text-[var(--text-3)]">
                      Daily free quota applies · Resets daily
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={checkText}
                      disabled={!text.trim() || checking}
                      className="editorial-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      {checking ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ScanSearch className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{checking ? 'Checking...' : 'Check for AI'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={humanize}
                      disabled={!text.trim() || loading}
                      className="editorial-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <WandSparkles className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{loading ? 'Humanizing...' : 'Humanize Text'}</span>
                    </button>
                  </div>
                </div>

                {/* Advanced Settings Toggle */}
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((open) => !open)}
                  aria-expanded={advancedOpen}
                  className="flex w-full items-center justify-center gap-2 border-t border-[var(--border-soft)] bg-[var(--surface-2)] py-3.5 text-xs font-semibold text-[var(--text-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Advanced Settings</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      advancedOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {advancedOpen && (
                  <div className="grid gap-4 border-t border-[var(--border-soft)] bg-[var(--surface)] px-4 sm:px-6 py-5 text-xs sm:grid-cols-3">
                    <label className="grid gap-1.5 font-semibold text-[var(--text-2)]">
                      <span>Preserve formatting</span>
                      <select
                        value={preserveFormatting}
                        onChange={(e) => setPreserveFormatting(e.target.value)}
                        className="rounded-xl border-[1.5px] border-[var(--border-soft)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--border)] focus:outline-none"
                      >
                        <option>Keep paragraphs</option>
                        <option>Plain text only</option>
                      </select>
                    </label>
                    <label className="grid gap-1.5 font-semibold text-[var(--text-2)]">
                      <span>Output length</span>
                      <select
                        value={outputLength}
                        onChange={(e) => setOutputLength(e.target.value)}
                        className="rounded-xl border-[1.5px] border-[var(--border-soft)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--border)] focus:outline-none"
                      >
                        <option>Match original</option>
                        <option>More concise</option>
                        <option>More detailed</option>
                      </select>
                    </label>
                    <label className="grid gap-1.5 font-semibold text-[var(--text-2)]">
                      <span>Writing style</span>
                      <select
                        value={writingStyle}
                        onChange={(e) => setWritingStyle(e.target.value)}
                        className="rounded-xl border-[1.5px] border-[var(--border-soft)] bg-[var(--input)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--border)] focus:outline-none"
                      >
                        <option>Auto (by level)</option>
                        <option>Natural</option>
                        <option>Professional</option>
                        <option>Conversational</option>
                      </select>
                    </label>
                  </div>
                )}
              </div>

              {humanized && (
                <section
                  aria-label="Humanized result"
                  className="editorial-framed-workspace p-5 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-soft)]">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                        Humanized result
                      </span>
                      <h2
                        className="mt-1 text-2xl font-normal text-[var(--text)]"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        Review before using
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={copy}
                      className="editorial-btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied' : 'Copy result'}</span>
                    </button>
                  </div>
                  <p className="mt-5 whitespace-pre-wrap text-[15px] leading-7 text-[var(--text)]">
                    {humanized}
                  </p>
                </section>
              )}
            </>
          ) : (
            <div className="grid gap-6 xl:grid-cols-12 items-start">
              <div className="xl:col-span-7 space-y-5 min-w-0">
                <div
                  onDrop={(event) => {
                    event.preventDefault();
                    void chooseFile(event.dataTransfer.files[0]);
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  className="rounded-[20px] border-[1.5px] border-dashed border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <input
                    ref={fileInput}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    hidden
                    onChange={(event) =>
                      void chooseFile(event.target.files?.[0])
                    }
                  />
                  <div
                    className="w-12 h-12 rounded-xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center mb-4"
                    style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                  >
                    <Upload className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-semibold text-[var(--text)]">
                    Check a document page by page
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-2)]">
                    Drop or browse a PDF or DOCX file (up to 25 MB). ToolOut extracts selectable text page by page and evaluates formulaic patterns.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={loading}
                    className="editorial-btn-primary mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{loading ? 'Analyzing...' : 'Browse files'}</span>
                  </button>

                  {fileName && (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5">
                      <FileText className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--text)]">
                          {fileName}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-2)]">
                          {(fileSize / 1024 / 1024).toFixed(2)} MB · {uploadState}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearFile}
                        aria-label="Remove uploaded document"
                        className="p-1.5 rounded-lg text-[var(--text-2)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {pages.length > 0 && (
                  <div
                    className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-6"
                    style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                      Document estimate
                    </p>
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-6">
                      <ScoreRing value={docScore} />
                      <div className="min-w-0">
                        <p className="text-xl font-bold text-[var(--text)]">
                          {docScore}% AI-likelihood estimate
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-2)]">
                          {successful.length} of {pages.length} pages ·{' '}
                          {docWords.toLocaleString()} words reviewed
                        </p>
                        <p className="mt-3 text-xs text-[var(--text-3)]">
                          Writing-pattern estimate only; not proof of authorship.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <aside
                aria-label="Page breakdown"
                className="xl:col-span-5 editorial-framed-workspace"
              >
                <div className="border-b-[1.5px] border-[var(--border)] p-5 bg-[var(--surface)]">
                  <h2 className="text-base font-semibold text-[var(--text)]">
                    Page breakdown
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-2)]">
                    Open any page to inspect detected writing signals.
                  </p>
                </div>
                <div className="max-h-[600px] divide-y divide-[var(--border-soft)] overflow-y-auto bg-[var(--surface)]">
                  {pages.length ? (
                    pages.map((page, index) => (
                      <div key={page.page}>
                        <button
                          type="button"
                          onClick={() =>
                            setPages((items) =>
                              items.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, open: !item.open }
                                  : item
                              )
                            )
                          }
                          aria-expanded={Boolean(page.open)}
                          className="flex w-full items-center gap-3 p-4 text-left hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                        >
                          <span className="grid w-7 h-7 place-items-center rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] font-mono text-xs font-bold text-[var(--text)] shrink-0">
                            {page.page}
                          </span>
                          <span className="flex-1 text-sm font-medium text-[var(--text-2)]">
                            Page {page.page}
                          </span>
                          <span
                            className={
                              page.error
                                ? 'text-xs font-semibold text-[var(--danger)]'
                                : 'text-sm font-mono font-bold text-[var(--text)]'
                            }
                          >
                            {page.error
                              ? 'Needs review'
                              : `${page.aiLikelihood}% AI`}
                          </span>
                          {page.open ? (
                            <ChevronUp className="w-4 h-4 text-[var(--text-2)] shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[var(--text-2)] shrink-0" aria-hidden="true" />
                          )}
                        </button>
                        {page.open && (
                          <div className="border-t border-[var(--border-soft)] bg-[var(--surface-2)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-2)]">
                            {page.error ? (
                              <p className="text-[var(--danger)] font-medium">
                                {page.error}
                              </p>
                            ) : (
                              <>
                                <p className="font-medium text-[var(--text)]">
                                  {page.summary}
                                </p>
                                <ul className="mt-2 list-disc space-y-1 pl-4">
                                  {page.signals.map((signal) => (
                                    <li key={signal}>{signal}</li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-sm text-[var(--text-3)] text-center">
                      No document selected yet.
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>
      }
      whyUseTitle="How the AI Text Humanizer Works"
      whyUseIntro="ToolOut's AI Humanizer analyzes machine-generated text for repetitive syntactic rhythms, unnatural sentence lengths, and stereotypical transitions. It offers adjustable rewriting modes to introduce natural vocabulary variation, smoother transitions, and human conversational cadences."
      whyUseFeatures={[
        {
          title: 'Paste or Upload Documents',
          description:
            'Paste your written text directly or upload DOCX and PDF documents to review writing patterns page by page.',
        },
        {
          title: 'Choose Rewriting Intensity',
          description:
            'Select your preferred rewriting variation from level 1 light polish to level 10 structural restructuring, with style and length controls.',
        },
        {
          title: 'Review & Export Cleanly',
          description:
            'Inspect rewritten sections, compare pasted-text pattern estimates side by side, and copy your polished draft.',
        },
      ]}
      idealWorkflowsTitle="Ideal Editorial & Review Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Editorial Draft Polishing',
          description:
            'Smooth out stiff AI transitions and repetitive phrasing in newsletters, blog drafts, and product notes while keeping facts intact.',
        },
        {
          title: 'Multi-Page Document Audits',
          description:
            'Inspect PDF and DOCX submissions page by page to spot boilerplate phrasing and uniform sentence cadence before publishing.',
        },
        {
          title: 'Tone & Clarity Adjustments',
          description:
            'Shift stiff machine prose into Natural, Professional, or Conversational phrasing without inventing unsupported claims.',
        },
      ]}
      faqs={[
        {
          question:
            'Does this tool guarantee passing all third-party AI detectors?',
          answer:
            'No. AI detection tools rely on heuristic probability scores and frequently generate false positives and false negatives. ToolOut focuses on improving prose quality, natural variation, and syntactic readability rather than guaranteeing a specific score.',
        },
        {
          question: 'Are my uploaded documents stored on ToolOut servers?',
          answer:
            'Uploaded files are parsed only for your active session to extract text for analysis. ToolOut does not sell, retain, or train AI models on user submissions.',
        },
        {
          question: 'What file types work in the page-by-page AI Checker?',
          answer:
            'You can upload selectable-text PDF and DOCX documents up to 25 MB. Scanned image-only PDFs require OCR before text can be extracted.',
        },
      ]}
      relatedToolIds={['word-counter', 'case-converter', 'diff-checker']}
    />
  );
}
