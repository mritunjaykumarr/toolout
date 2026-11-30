'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Copy,
  Check,
  Trash2,
  Download,
  Upload,
  BarChart2,
  BookOpen,
  Volume2,
  ShieldCheck,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { ToolShell } from '@/components/tool-shell';
import { countWords } from '@/lib/wordCount';
import { trackToolEvent } from '@/lib/toolAnalytics';

export default function WordCounterPage() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [fileError, setFileError] = useState('');
  const measured = useRef(false);
  const opened = useRef(false);

  useEffect(() => {
    if (!opened.current) {
      trackToolEvent('tool_opened', 'word-counter');
      opened.current = true;
    }
    if (countWords(text) > 0 && !measured.current) {
      trackToolEvent('tool_processing_completed', 'word-counter');
      measured.current = true;
    }
  }, [text]);

  // Statistics calculation
  const stats = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        words: 0,
        charsWithSpaces: 0,
        charsNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTimeMinutes: 0,
        speakingTimeMinutes: 0,
        lines: 0,
        avgWordLength: 0,
      };
    }

    const words = countWords(trimmed);
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s+/g, '').length;

    // Sentence match: periods, exclamations, question marks followed by space or end
    const sentences =
      (text.match(/[^.!?]+[.!?]+(\s|$)/g) || []).length || (words > 0 ? 1 : 0);

    // Paragraphs: blocks separated by newlines
    const paragraphs = text
      .split(/\n+/)
      .filter((p) => p.trim().length > 0).length;
    const lines = text.split('\n').length;

    // Reading time: ~200 words per minute; Speaking time: ~130 wpm
    const readingTimeMinutes = Math.ceil(words / 200);
    const speakingTimeMinutes = Math.ceil(words / 130);
    const avgWordLength = words > 0 ? +(charsNoSpaces / words).toFixed(1) : 0;

    return {
      words,
      charsWithSpaces,
      charsNoSpaces,
      sentences,
      paragraphs,
      readingTimeMinutes,
      speakingTimeMinutes,
      lines,
      avgWordLength,
    };
  }, [text]);

  // Keyword Density (exclude basic English stop words)
  const topKeywords = useMemo(() => {
    if (!text.trim()) return [];
    const stopWords = new Set([
      'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
      'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
      'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
      'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
      'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
    ]);

    const words = (text.toLowerCase().match(/\b[a-z0-9_-]{2,}\b/g) || []).filter(
      (w) => !stopWords.has(w)
    );

    const totalWords = words.length;
    if (totalWords === 0) return [];

    const counts: Record<string, number> = {};
    for (const word of words) {
      counts[word] = (counts[word] || 0) + 1;
    }

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({
        word,
        count,
        percentage: ((count / totalWords) * 100).toFixed(1),
      }));
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setFileError('');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFileError('Copy failed. Select the text and copy it manually.');
    }
  };

  const handleClear = () => {
    setText('');
    setFileError('');
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toolout-document-${Date.now()}.txt`;
    a.click();
    trackToolEvent('output_downloaded', 'word-counter');
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !file.name.toLowerCase().endsWith('.txt') ||
      file.size > 2 * 1024 * 1024
    ) {
      setFileError('Choose a plain-text .txt file up to 2 MB.');
      trackToolEvent('tool_processing_failed', 'word-counter');
      return;
    }
    setFileError('');
    trackToolEvent('file_upload_started', 'word-counter');
    const reader = new FileReader();
    reader.onload = (event) => {
      setText(String(event.target?.result || ''));
    };
    reader.onerror = () => {
      setFileError('This text file could not be read. Try another file.');
      trackToolEvent('tool_processing_failed', 'word-counter');
    };
    reader.readAsText(file);
  };

  const transformCase = (
    type: 'upper' | 'lower' | 'title' | 'sentence' | 'clean'
  ) => {
    if (!text) return;
    switch (type) {
      case 'upper':
        setText(text.toUpperCase());
        break;
      case 'lower':
        setText(text.toLowerCase());
        break;
      case 'title':
        setText(
          text.replace(
            /\w\S*/g,
            (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
          )
        );
        break;
      case 'sentence':
        setText(
          text
            .toLowerCase()
            .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase())
        );
        break;
      case 'clean':
        setText(
          text
            .replace(/[ \t]+/g, ' ')
            .replace(/\n\s*\n/g, '\n\n')
            .trim()
        );
        break;
    }
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Text', href: '/tools' },
        { label: 'Word Counter' },
      ]}
      eyebrow="TEXT TOOL · WRITING ANALYTICS"
      title="Word Counter & Text Studio."
      italicTitleWord="Studio."
      description="Instantly calculate words, characters, sentences, reading duration, speaking time, and keyword frequency locally in your browser."
      processingMode="client"
      workspace={
        <div className="space-y-6">
          {fileError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-2xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          {/* Real-time KPI Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div
              className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <span className="text-xs text-[var(--text-2)] font-semibold uppercase tracking-wider mb-1">
                Words
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[var(--text)] font-mono tracking-tight">
                {stats.words.toLocaleString()}
              </span>
            </div>

            <div
              className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <span className="text-xs text-[var(--text-2)] font-semibold uppercase tracking-wider mb-1">
                Characters
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[var(--success)] font-mono tracking-tight">
                {stats.charsWithSpaces.toLocaleString()}
              </span>
              <span className="text-xs text-[var(--text-3)] mt-0.5">
                {stats.charsNoSpaces} no spaces
              </span>
            </div>

            <div
              className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <span className="text-xs text-[var(--text-2)] font-semibold uppercase tracking-wider mb-1">
                Sentences
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[var(--info)] font-mono tracking-tight">
                {stats.sentences.toLocaleString()}
              </span>
            </div>

            <div
              className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <span className="text-xs text-[var(--text-2)] font-semibold uppercase tracking-wider mb-1">
                Paragraphs
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[var(--accent)] font-mono tracking-tight">
                {stats.paragraphs.toLocaleString()}
              </span>
              <span className="text-xs text-[var(--text-3)] mt-0.5">
                {stats.lines} {stats.lines === 1 ? 'line' : 'lines'}
              </span>
            </div>

            <div
              className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <div className="flex items-center gap-1 text-xs text-[var(--text-2)] font-semibold uppercase tracking-wider mb-1">
                <BookOpen className="w-3.5 h-3.5 text-[var(--warning)]" aria-hidden="true" />
                <span>Reading</span>
              </div>
              <span className="text-2xl sm:text-3xl font-bold text-[var(--warning)] font-mono tracking-tight">
                {stats.readingTimeMinutes}{' '}
                <span className="text-xs font-medium text-[var(--text-2)]">min</span>
              </span>
              <span className="text-xs text-[var(--text-3)] mt-0.5">@ 200 WPM</span>
            </div>

            <div
              className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-4 flex flex-col items-center justify-center text-center"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <div className="flex items-center gap-1 text-xs text-[var(--text-2)] font-semibold uppercase tracking-wider mb-1">
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Speaking</span>
              </div>
              <span className="text-2xl sm:text-3xl font-bold text-[var(--text)] font-mono tracking-tight">
                {stats.speakingTimeMinutes}{' '}
                <span className="text-xs font-medium text-[var(--text-2)]">min</span>
              </span>
              <span className="text-xs text-[var(--text-3)] mt-0.5">@ 130 WPM</span>
            </div>
          </div>

          {/* Framed 2-Pane Editor & Insights */}
          <div className="editorial-framed-workspace">
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x-[1.5px] lg:divide-[var(--border)] min-w-0">
              {/* Main Text Input Area */}
              <div className="lg:col-span-8 flex flex-col min-w-0">
                <div className="editorial-pane-toolbar">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-semibold text-[var(--text-2)] mr-1">
                      Quick case:
                    </span>
                    <button
                      type="button"
                      onClick={() => transformCase('upper')}
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] font-mono text-xs font-semibold transition-colors cursor-pointer"
                    >
                      UPPER
                    </button>
                    <button
                      type="button"
                      onClick={() => transformCase('lower')}
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] font-mono text-xs font-semibold transition-colors cursor-pointer"
                    >
                      lower
                    </button>
                    <button
                      type="button"
                      onClick={() => transformCase('title')}
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] font-mono text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Title Case
                    </button>
                    <button
                      type="button"
                      onClick={() => transformCase('sentence')}
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] font-mono text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Sentence case
                    </button>
                    <button
                      type="button"
                      onClick={() => transformCase('clean')}
                      title="Remove extra whitespace & redundant lines"
                      className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--input)] border border-[var(--border-soft)] text-[var(--text)] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Clean Spaces
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 ml-auto">
                    <label className="editorial-btn-secondary cursor-pointer px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload .txt</span>
                      <input
                        type="file"
                        accept=".txt,.md,.text"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={!text}
                      title="Download as text file"
                      className="editorial-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleClear}
                      disabled={!text}
                      title="Clear editor"
                      className="editorial-btn-secondary px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--danger)] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopy}
                      disabled={!text}
                      className="editorial-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  aria-label="Draft text input for word and character counting"
                  placeholder="Paste or type your text here to begin instant real-time analysis..."
                  className="w-full flex-1 min-h-[340px] lg:min-h-[420px] p-4 sm:p-5 bg-[var(--input)] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none resize-y font-sans text-sm leading-relaxed border-0"
                />

                <div className="editorial-pane-status">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                    <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                    <span>100% client-side analysis · Never leaves your browser</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    Avg. {stats.avgWordLength} chars/word
                  </span>
                </div>
              </div>

              {/* Keyword Density & Quick Specs Sidebar */}
              <div className="lg:col-span-4 flex flex-col min-w-0 bg-[var(--surface)]">
                <div className="editorial-pane-toolbar">
                  <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                    <BarChart2 className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Top Keyword Frequency</span>
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-5 flex-1">
                  {topKeywords.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-2)] p-6 text-center">
                      <p className="text-xs text-[var(--text-2)] leading-relaxed">
                        Type or paste text to reveal repeated terms and phrase frequency (excludes common English stop words).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {topKeywords.map((item) => (
                        <div
                          key={item.word}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] text-xs"
                        >
                          <span className="text-[var(--text)] font-mono font-medium truncate">
                            {item.word}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[var(--text-2)] font-mono">
                              {item.count}×
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25 text-xs font-mono font-semibold">
                              {item.percentage}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-4 text-xs space-y-2.5 text-[var(--text-2)]">
                    <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2">
                      <span>Avg. Word Length</span>
                      <span className="text-[var(--text)] font-mono font-semibold">
                        {stats.avgWordLength} chars
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2">
                      <span>Total Lines</span>
                      <span className="text-[var(--text)] font-mono font-semibold">
                        {stats.lines}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Processing</span>
                      <span className="text-[var(--success)] font-semibold">
                        100% Client-Side
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--input)] p-4 space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-2)] block">
                      Continue your task
                    </span>
                    <ul className="space-y-2 text-xs">
                      <li>
                        <Link
                          href="/tools/case-converter"
                          className="theme-link font-semibold inline-flex items-center gap-1"
                        >
                          <span>Convert capitalization for headings</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/tools/diff-checker"
                          className="theme-link font-semibold inline-flex items-center gap-1"
                        >
                          <span>Compare the original and revised draft</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Check a draft's length and speaking time"
      whyUseIntro="Text is processed in the browser. Reading and speaking times are practical WPM estimates rather than measurements of a particular person."
      whyUseFeatures={[
        {
          title: 'Paste or Load Plain Text',
          description:
            'Paste your draft or load a plain-text .txt file up to 2 MB. Word and character counts update immediately as you edit.',
        },
        {
          title: 'Check Character & Length Limits',
          description:
            'Use character totals (with and without spaces) to verify strict length limits. Whitespace separates words and punctuation-only tokens are excluded; languages without spaces need a language-specific counter.',
        },
        {
          title: 'Review Keyword Frequency',
          description:
            'Review repeated terms, then copy or download your revised text. Keyword frequency excludes common English stop words and is a repetition guide, not an SEO ranking score.',
        },
      ]}
      idealWorkflowsTitle="Worked Example, Privacy & Counting Limits"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Worked Example (200 / 130 WPM)',
          description:
            '"Hello world!" has 2 words, 12 characters including spaces and 11 without spaces. Reading time uses 200 WPM and speaking time uses 130 WPM rounded up to whole minutes — so a 400-word draft shows 2 min reading and 4 min speaking.',
        },
        {
          title: 'Sentence & Paragraph Rules',
          description:
            'Sentence splitting is approximate around abbreviations, and each non-empty line counts as a paragraph for quick structural checking.',
        },
        {
          title: 'Browser Scope & Unicode Notes',
          description:
            'Text stays strictly inside your browser with zero server uploads. Note that JavaScript character counts can count certain emojis as more than one unit.',
        },
      ]}
      faqs={[
        {
          question: 'How is word count and reading time calculated?',
          answer:
            'Word count separates words by whitespace while excluding punctuation-only tokens. Reading time is estimated at 200 words per minute (WPM) and speaking time at 130 WPM, each rounded up to whole minutes.',
        },
        {
          question: 'Is my text stored or uploaded to any server?',
          answer:
            'Never. ToolOut runs completely within your web browser using client-side JavaScript. None of your writing, essays, or confidential business documents are ever transmitted over the network.',
        },
        {
          question: 'What counting limitations should I keep in mind?',
          answer:
            'Reading and speaking speeds are averages, sentence splitting is approximate around abbreviations, each non-empty line counts as a paragraph, languages written without spaces need a dedicated counter, and JavaScript character length can count an emoji as more than one unit.',
        },
      ]}
      relatedToolIds={['case-converter', 'diff-checker', 'ai-humanizer']}
    />
  );
}
