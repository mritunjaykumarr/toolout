'use client';

import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  Trash2,
  Download,
  CheckCircle2,
  ShieldCheck,
  Type,
  Code2,
  Sparkles,
} from 'lucide-react';
import { ToolShell } from '@/components/tool-shell';

export default function CaseConverterPage() {
  const [text, setText] = useState(
    'toolout offers privacy-first, zero-server developer and text tools. convert your case instantly!'
  );
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? (trimmed.match(/\b[^\s]+\b/g) || []).length : 0;
    const chars = text.length;
    const lines = trimmed ? text.split('\n').length : 0;
    return { words, chars, lines };
  }, [text]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const copyToClipboard = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  // Conversions
  const toSentenceCase = () => {
    const res = text
      .toLowerCase()
      .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
    setText(res);
    showToast('Converted to Sentence case');
  };

  const toLowerCase = () => {
    setText(text.toLowerCase());
    showToast('Converted to lowercase');
  };

  const toUpperCase = () => {
    setText(text.toUpperCase());
    showToast('Converted to UPPERCASE');
  };

  const toTitleCase = () => {
    const minorWords = new Set([
      'a',
      'an',
      'the',
      'and',
      'but',
      'or',
      'for',
      'nor',
      'on',
      'at',
      'to',
      'from',
      'by',
      'over',
      'of',
      'in',
    ]);
    const res = text
      .toLowerCase()
      .split('\n')
      .map((line) =>
        line
          .split(' ')
          .map((word, idx) => {
            if (idx === 0 || !minorWords.has(word)) {
              return word.charAt(0).toUpperCase() + word.slice(1);
            }
            return word;
          })
          .join(' ')
      )
      .join('\n');
    setText(res);
    showToast('Converted to Title Case');
  };

  const toAlternatingCase = () => {
    let flag = true;
    const res = text
      .split('')
      .map((c) => {
        if (/[a-zA-Z]/.test(c)) {
          const char = flag ? c.toLowerCase() : c.toUpperCase();
          flag = !flag;
          return char;
        }
        return c;
      })
      .join('');
    setText(res);
    showToast('Converted to aLtErNaTiNg cAsE');
  };

  const getCleanTokens = (str: string): string[] => {
    return str
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_\-./\\]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  };

  const toCamelCase = () => {
    const lines = text.split('\n');
    const res = lines
      .map((line) => {
        const tokens = getCleanTokens(line);
        if (tokens.length === 0) return '';
        return tokens
          .map((t, idx) =>
            idx === 0
              ? t.toLowerCase()
              : t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()
          )
          .join('');
      })
      .join('\n');
    setText(res);
    showToast('Converted to camelCase');
  };

  const toPascalCase = () => {
    const lines = text.split('\n');
    const res = lines
      .map((line) => {
        const tokens = getCleanTokens(line);
        return tokens
          .map((t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())
          .join('');
      })
      .join('\n');
    setText(res);
    showToast('Converted to PascalCase');
  };

  const toSnakeCase = () => {
    const lines = text.split('\n');
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toLowerCase()).join('_'))
      .join('\n');
    setText(res);
    showToast('Converted to snake_case');
  };

  const toKebabCase = () => {
    const lines = text.split('\n');
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toLowerCase()).join('-'))
      .join('\n');
    setText(res);
    showToast('Converted to kebab-case');
  };

  const toConstantCase = () => {
    const lines = text.split('\n');
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toUpperCase()).join('_'))
      .join('\n');
    setText(res);
    showToast('Converted to CONSTANT_CASE');
  };

  const toDotCase = () => {
    const lines = text.split('\n');
    const res = lines
      .map((line) => getCleanTokens(line).map((t) => t.toLowerCase()).join('.'))
      .join('\n');
    setText(res);
    showToast('Converted to dot.case');
  };

  const reverseText = () => {
    setText(text.split('').reverse().join(''));
    showToast('Reversed character order');
  };

  const stripExtraSpaces = () => {
    const res = text
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .filter((line, i, arr) => line !== '' || (arr[i - 1] && arr[i - 1] !== ''))
      .join('\n');
    setText(res);
    showToast('Removed redundant whitespaces');
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toolout-converted-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const standardCases = [
    { label: 'Sentence case', sub: 'Capitalize first word', onClick: toSentenceCase },
    { label: 'Title Case', sub: 'Headline Style', onClick: toTitleCase },
    { label: 'UPPERCASE', sub: 'ALL CAPITAL LETTERS', onClick: toUpperCase },
    { label: 'lowercase', sub: 'all small letters', onClick: toLowerCase },
  ];

  const codeCases = [
    { label: 'camelCase', onClick: toCamelCase, tone: 'text-[var(--accent)]' },
    { label: 'PascalCase', onClick: toPascalCase, tone: 'text-[var(--info)]' },
    { label: 'kebab-case', onClick: toKebabCase, tone: 'text-[var(--success)]' },
    { label: 'snake_case', onClick: toSnakeCase, tone: 'text-[var(--warning)]' },
    { label: 'CONSTANT_CASE', onClick: toConstantCase, tone: 'text-[var(--danger)]' },
    { label: 'dot.case', onClick: toDotCase, tone: 'text-[var(--text)]' },
  ];

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-[var(--text)] px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs font-semibold"
          style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
        >
          <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <ToolShell
        breadcrumbs={[
          { label: 'Text', href: '/tools' },
          { label: 'Case Converter' },
        ]}
        eyebrow="TEXT TOOL · CASE FORMATTER"
        title="Case Converter & Code Formatter."
        italicTitleWord="Formatter."
        description="Transform any text between Sentence case, Title Case, UPPERCASE, lowercase, and developer naming styles like camelCase, snake_case, and kebab-case in one click."
        processingMode="client"
        workspace={
          <div className="editorial-framed-workspace">
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x-[1.5px] lg:divide-[var(--border)] min-w-0">
              {/* LEFT PANE: Text Editor */}
              <div className="lg:col-span-8 flex flex-col min-w-0">
                <div className="editorial-pane-toolbar">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-2)]">
                    <span>
                      Words:{' '}
                      <strong className="text-[var(--text)] font-mono">{stats.words}</strong>
                    </span>
                    <span>
                      Characters:{' '}
                      <strong className="text-[var(--text)] font-mono">{stats.chars}</strong>
                    </span>
                    <span>
                      Lines:{' '}
                      <strong className="text-[var(--text)] font-mono">{stats.lines}</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={!text}
                      className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setText('');
                        showToast('Editor cleared');
                      }}
                      disabled={!text}
                      title="Clear text"
                      aria-label="Clear text"
                      className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--danger)] disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>

                    <button
                      type="button"
                      onClick={copyToClipboard}
                      disabled={!text}
                      className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied' : 'Copy Result'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  aria-label="Text input for case conversion"
                  placeholder="Paste or type text to convert case..."
                  className="w-full flex-1 min-h-[340px] lg:min-h-[420px] p-4 sm:p-5 bg-[var(--input)] text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none resize-y font-mono text-sm leading-relaxed border-0"
                />

                <div className="editorial-pane-status">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                    <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                    <span>Instant client-side transformation · 100% private</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    Multi-line aware
                  </span>
                </div>
              </div>

              {/* RIGHT PANE: Transform Controls */}
              <div className="lg:col-span-4 flex flex-col min-w-0 bg-[var(--surface)]">
                <div className="editorial-pane-toolbar">
                  <span className="text-sm font-semibold text-[var(--text)] inline-flex items-center gap-2">
                    <Type className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Transform Case</span>
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-5 flex-1">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-2)] block mb-2.5">
                      Standard Typography
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
                      {standardCases.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.onClick}
                          className="p-3 rounded-xl bg-[var(--input)] hover:bg-[var(--surface-2)] border-[1.5px] border-[var(--border-soft)] hover:border-[var(--border)] text-left transition-colors cursor-pointer"
                        >
                          <span className="block text-xs font-bold text-[var(--text)]">
                            {item.label}
                          </span>
                          <span className="block text-xs text-[var(--text-3)] mt-0.5">
                            {item.sub}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-soft)]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-2)] mb-2.5">
                      <Code2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>Code &amp; Engineering</span>
                    </span>
                    <div className="grid grid-cols-2 gap-2 font-mono">
                      {codeCases.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.onClick}
                          className={`px-3 py-2.5 rounded-xl bg-[var(--input)] hover:bg-[var(--surface-2)] border-[1.5px] border-[var(--border-soft)] hover:border-[var(--border)] text-xs font-semibold text-left transition-colors cursor-pointer truncate ${item.tone}`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-soft)]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-2)] mb-2.5">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>Utility &amp; Cleanup</span>
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={toAlternatingCase}
                        className="px-3 py-2.5 rounded-xl bg-[var(--input)] hover:bg-[var(--surface-2)] border-[1.5px] border-[var(--border-soft)] hover:border-[var(--border)] text-xs font-semibold font-mono text-[var(--text)] text-left transition-colors cursor-pointer"
                      >
                        aLtErNaTe
                      </button>

                      <button
                        type="button"
                        onClick={reverseText}
                        className="px-3 py-2.5 rounded-xl bg-[var(--input)] hover:bg-[var(--surface-2)] border-[1.5px] border-[var(--border-soft)] hover:border-[var(--border)] text-xs font-semibold text-[var(--text)] text-left transition-colors cursor-pointer"
                      >
                        Reverse Text
                      </button>

                      <button
                        type="button"
                        onClick={stripExtraSpaces}
                        className="col-span-2 px-3 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--input)] border-[1.5px] border-[var(--border)] text-xs font-semibold text-[var(--text)] text-center transition-colors cursor-pointer"
                      >
                        Clean Extra Spaces &amp; Blank Lines
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
        whyUseTitle="Instant Typography & Developer Casing"
        whyUseIntro="Switch effortlessly between editorial headline capitalization and programming identifier conventions without manual retyping or external scripts."
        whyUseFeatures={[
          {
            title: 'Editorial Title & Sentence Rules',
            description:
              'Leaves minor connecting words like "and", "in", and "of" lowercase in Title Case while capitalizing leading words and sentence boundaries accurately.',
          },
          {
            title: 'Smart Code Identifier Parsing',
            description:
              'Splits camelCase, PascalCase, underscores, hyphens, slashes, and dots into clean word tokens before converting line by line.',
          },
          {
            title: 'Zero-Server Privacy',
            description:
              'Every transformation runs locally in your browser with instant clipboard copy and plain-text .txt download.',
          },
        ]}
        idealWorkflowsTitle="Ideal Writing & Engineering Workflows"
        workflowsTone="sage"
        idealWorkflows={[
          {
            title: 'Article Headlines & Copyediting',
            description:
              'Fix accidental Caps Lock paragraphs to Sentence case or format blog headings into consistent Title Case before publishing.',
          },
          {
            title: 'API Keys, Variables & CSS Classes',
            description:
              'Batch-convert multi-line field names into camelCase, PascalCase, snake_case, kebab-case, or CONSTANT_CASE environment keys.',
          },
          {
            title: 'Whitespace & Paste Cleanup',
            description:
              'Strip redundant tabs, repeated spaces, and stray blank lines from copied PDF or spreadsheet text in one click.',
          },
        ]}
        faqs={[
          {
            question: 'What is Title Case?',
            answer:
              'Title Case capitalizes the first letter of major words while leaving short connecting words (prepositions and conjunctions like "and", "or", "in", "to") lowercase, matching standard editorial and book headline rules.',
          },
          {
            question: 'How does camelCase vs PascalCase work?',
            answer: (
              <>
                In camelCase, the initial word begins with a lowercase letter (e.g.,{' '}
                <code className="font-mono text-[var(--accent)]">userAccountProfile</code>). In
                PascalCase, every word including the first begins with an uppercase letter (e.g.,{' '}
                <code className="font-mono text-[var(--accent)]">UserAccountProfile</code>).
              </>
            ),
          },
          {
            question: 'Can I convert a list of identifiers across multiple lines?',
            answer:
              'Yes. Code styles such as camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and dot.case preserve line breaks and transform each line independently.',
          },
        ]}
        relatedToolIds={['word-counter', 'diff-checker', 'ai-humanizer']}
      />
    </>
  );
}
