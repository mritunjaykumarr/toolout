'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  Terminal,
  Trash2,
} from 'lucide-react';
import { ToolShell } from '@/components/tool-shell';

type CodeLang = 'html' | 'css' | 'js';

interface PlaygroundPreset {
  id: string;
  label: string;
  html: string;
  css: string;
  js: string;
}

interface ConsoleEntry {
  id: number;
  level: 'log' | 'warn' | 'error';
  message: string;
}

const STORAGE_KEY = 'toolout_playground_state_v2';

const PRESETS: PlaygroundPreset[] = [
  {
    id: 'minimal-card',
    label: 'Minimal card',
    html: `<article class="editorial-demo">
  <span class="pill">ToolOut Sandbox</span>
  <h1>Warm Editorial Card</h1>
  <p>
    Live HTML, CSS, and JavaScript rendering inside an isolated browser sandbox.
  </p>
  <button id="demo-btn" type="button">
    Run Interactive Action
  </button>
  <p id="status-out" class="status-note">Click the button to log an event.</p>
</article>`,
    css: `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #EFC15A;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #17140F;
}

.editorial-demo {
  width: 100%;
  max-width: 360px;
  padding: 28px;
  border-radius: 18px;
  background: #FBF8F1;
  border: 1.5px solid #17140F;
  box-shadow: 6px 6px 0 #17140F;
  text-align: center;
}

.pill {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: #CFDCC8;
  border: 1.5px solid #17140F;
  margin-bottom: 14px;
}

h1 {
  margin: 0 0 8px;
  font-size: 24px;
  letter-spacing: -0.02em;
}

p {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.55;
  color: #4A443B;
}

button {
  width: 100%;
  padding: 11px 18px;
  border-radius: 10px;
  border: 1.5px solid #17140F;
  background: #C73E14;
  color: #FFFFFF;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 3px 3px 0 #17140F;
}

button:hover {
  transform: translate(-1px, -1px);
  box-shadow: 4px 4px 0 #17140F;
}

.status-note {
  margin: 14px 0 0;
  font-size: 12.5px;
  color: #2F6B4A;
  font-weight: 600;
}`,
    js: `const btn = document.getElementById("demo-btn");
const out = document.getElementById("status-out");
let clicks = 0;

if (btn && out) {
  btn.addEventListener("click", () => {
    clicks += 1;
    const msg = "Action ran cleanly (" + clicks + "x)";
    out.textContent = msg;
    console.log(msg);
  });
}`,
  },
  {
    id: 'glassmorphism',
    label: 'Glassmorphism',
    html: `<section class="glass-card">
  <div class="eyebrow">Next-Gen CSS</div>
  <h2>Frosted Surface UI</h2>
  <p>Layered translucency using native CSS backdrop-filter in an isolated iframe.</p>
</section>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(135deg, #1F4E8C 0%, #17140F 100%);
  font-family: system-ui, -apple-system, sans-serif;
  color: #FBF8F1;
}

.glass-card {
  max-width: 340px;
  padding: 28px;
  border-radius: 18px;
  background: rgba(251, 248, 241, 0.12);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1.5px solid rgba(251, 248, 241, 0.32);
  text-align: center;
}

.eyebrow {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #EFC15A;
  font-weight: 700;
}

h2 {
  margin: 10px 0 8px;
  font-size: 22px;
}

p {
  margin: 0;
  font-size: 14px;
  color: #E4DED2;
  line-height: 1.55;
}`,
    js: `console.log("Glassmorphism preset ready.");`,
  },
  {
    id: 'neon-glow',
    label: 'Neon glow',
    html: `<div class="terminal-box">
  <h3>SANDBOX ENGINE</h3>
  <p>Isolated execution ready</p>
</div>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #14120F;
  font-family: ui-monospace, SFMono-Regular, monospace;
}

.terminal-box {
  border: 2px solid #7FD3A0;
  padding: 26px 34px;
  border-radius: 14px;
  color: #7FD3A0;
  text-align: center;
  box-shadow: 0 0 18px rgba(127, 211, 160, 0.35);
}

h3 {
  margin: 0;
  font-size: 18px;
  letter-spacing: 2px;
}

p {
  margin: 10px 0 0;
  font-size: 13px;
  color: #F4EFE6;
}`,
    js: `console.log("Terminal engine initialized.");`,
  },
  {
    id: 'blank',
    label: 'Blank',
    html: `<main class="blank-stage">
  <h1>Start building</h1>
  <p>Edit HTML, CSS, or JavaScript to test your layout.</p>
</main>`,
    css: `body {
  margin: 0;
  padding: 32px;
  font-family: system-ui, sans-serif;
  background: #FBF8F1;
  color: #17140F;
}`,
    js: `// Write JavaScript here\nconsole.log("Blank canvas ready.");`,
  },
];

function tokenizeLine(line: string, lang: CodeLang): React.ReactNode[] {
  if (line.length === 0) return [' '];

  if (lang === 'html') {
    const tokens: React.ReactNode[] = [];
    const regex = /(<!--[\s\S]*?-->|<\/?[A-Za-z0-9-]+|\/?>|[A-Za-z_:][-A-Za-z0-9_:.]*(?==)|"[^"]*"|'[^']*')/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > last) {
        tokens.push(line.slice(last, m.index));
      }
      const val = m[0];
      if (val.startsWith('<!--')) {
        tokens.push(
          <span key={k++} className="italic" style={{ color: 'var(--syntax-comment)' }}>
            {val}
          </span>
        );
      } else if (val.startsWith('<') || val === '>' || val === '/>') {
        tokens.push(
          <span key={k++} style={{ color: 'var(--syntax-tag)', fontWeight: 600 }}>
            {val}
          </span>
        );
      } else if (val.startsWith('"') || val.startsWith("'")) {
        tokens.push(
          <span key={k++} style={{ color: 'var(--syntax-string)' }}>
            {val}
          </span>
        );
      } else {
        tokens.push(
          <span key={k++} style={{ color: 'var(--syntax-attr)' }}>
            {val}
          </span>
        );
      }
      last = regex.lastIndex;
    }
    if (last < line.length) tokens.push(line.slice(last));
    return tokens;
  }

  if (lang === 'css') {
    const tokens: React.ReactNode[] = [];
    const regex = /(\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|[a-z-]+(?=\s*:)|#[0-9a-fA-F]{3,8}\b|[.@][A-Za-z0-9_-]+)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > last) tokens.push(line.slice(last, m.index));
      const val = m[0];
      if (val.startsWith('/*')) {
        tokens.push(
          <span key={k++} className="italic" style={{ color: 'var(--syntax-comment)' }}>
            {val}
          </span>
        );
      } else if (val.startsWith('"') || val.startsWith("'") || val.startsWith('#')) {
        tokens.push(
          <span key={k++} style={{ color: 'var(--syntax-string)' }}>
            {val}
          </span>
        );
      } else if (val.startsWith('.') || val.startsWith('@')) {
        tokens.push(
          <span key={k++} style={{ color: 'var(--syntax-tag)', fontWeight: 600 }}>
            {val}
          </span>
        );
      } else {
        tokens.push(
          <span key={k++} style={{ color: 'var(--syntax-attr)' }}>
            {val}
          </span>
        );
      }
      last = regex.lastIndex;
    }
    if (last < line.length) tokens.push(line.slice(last));
    return tokens;
  }

  // JavaScript tokenizer
  const tokens: React.ReactNode[] = [];
  const regex = /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:const|let|var|function|return|if|else|for|while|import|export|from|new|true|false|null|undefined|async|await)\b|\b(?:document|window|console|Math|Array|Object|String|Number)\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = regex.exec(line)) !== null) {
    if (m.index > last) tokens.push(line.slice(last, m.index));
    const val = m[0];
    if (val.startsWith('//') || val.startsWith('/*')) {
      tokens.push(
        <span key={k++} className="italic" style={{ color: 'var(--syntax-comment)' }}>
          {val}
        </span>
      );
    } else if (val.startsWith('"') || val.startsWith("'") || val.startsWith('`')) {
      tokens.push(
        <span key={k++} style={{ color: 'var(--syntax-string)' }}>
          {val}
        </span>
      );
    } else if (/^(document|window|console|Math|Array|Object|String|Number)$/.test(val)) {
      tokens.push(
        <span key={k++} style={{ color: 'var(--syntax-attr)' }}>
          {val}
        </span>
      );
    } else {
      tokens.push(
        <span key={k++} style={{ color: 'var(--syntax-tag)', fontWeight: 600 }}>
          {val}
        </span>
      );
    }
    last = regex.lastIndex;
  }
  if (last < line.length) tokens.push(line.slice(last));
  return tokens;
}

function buildSandboxDocument(html: string, css: string, js: string, runId: number): string {
  const bridge = `<script>
(function(){
  var rid = ${runId};
  function send(level, args) {
    try {
      var msg = Array.prototype.slice.call(args).map(function(a) {
        if (typeof a === 'object' && a !== null) {
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }
        return String(a);
      }).join(' ');
      window.parent.postMessage({ source: 'toolout-playground', runId: rid, level: level, message: msg }, '*');
    } catch (e) {}
  }
  var origLog = console.log, origWarn = console.warn, origErr = console.error;
  console.log = function(){ send('log', arguments); origLog.apply(console, arguments); };
  console.warn = function(){ send('warn', arguments); origWarn.apply(console, arguments); };
  console.error = function(){ send('error', arguments); origErr.apply(console, arguments); };
  window.addEventListener('error', function(ev) {
    send('error', [ev.message || 'Script runtime error']);
  });
  window.addEventListener('unhandledrejection', function(ev) {
    send('error', ['Unhandled promise rejection: ' + (ev.reason ? String(ev.reason) : 'unknown')]);
  });
})();
</script>`;

  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  const trimmed = html.trim();

  if (/<!doctype|<html\b/i.test(trimmed)) {
    const headInject = `${bridge}<style>${css}</style>`;
    const bodyInject = `<script>${safeJs}</script>`;
    let doc = trimmed;
    if (/<\/head>/i.test(doc)) {
      doc = doc.replace(/<\/head>/i, `${headInject}</head>`);
    } else {
      doc = headInject + doc;
    }
    if (/<\/body>/i.test(doc)) {
      doc = doc.replace(/<\/body>/i, `${bodyInject}</body>`);
    } else {
      doc = doc + bodyInject;
    }
    return doc;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${bridge}
<style>${css}</style>
</head>
<body>
${html}
<script>
try {
${safeJs}
} catch (err) {
  console.error(err && err.message ? err.message : String(err));
}
</script>
</body>
</html>`;
}

export default function CodePlaygroundTool() {
  const defaultPreset = PRESETS[0];
  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);
  const [pendingPreset, setPendingPreset] = useState<PlaygroundPreset | null>(null);
  const [activeLang, setActiveLang] = useState<CodeLang>('html');
  const [mobilePane, setMobilePane] = useState<'code' | 'preview'>('code');

  const [html, setHtml] = useState<string>(defaultPreset.html);
  const [css, setCss] = useState<string>(defaultPreset.css);
  const [js, setJs] = useState<string>(defaultPreset.js);

  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [runId, setRunId] = useState<number>(1);
  const [committedState, setCommittedState] = useState({
    html: defaultPreset.html,
    css: defaultPreset.css,
    js: defaultPreset.js,
  });

  const [copied, setCopied] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Hydrate from localStorage on mount if present
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.html === 'string' && typeof parsed.css === 'string' && typeof parsed.js === 'string') {
          setHtml(parsed.html);
          setCss(parsed.css);
          setJs(parsed.js);
          setCommittedState({ html: parsed.html, css: parsed.css, js: parsed.js });
          if (typeof parsed.presetId === 'string') setActivePresetId(parsed.presetId);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Save draft to localStorage cleanly
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ html, css, js, presetId: activePresetId })
      );
    } catch {
      // ignore storage errors
    }
  }, [html, css, js, activePresetId]);

  // Auto-refresh debounce when enabled
  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setTimeout(() => {
      setConsoleLogs([]);
      setCommittedState({ html, css, js });
      setRunId((n) => n + 1);
    }, 260);
    return () => clearTimeout(timer);
  }, [html, css, js, autoRefresh]);

  // Listen to sandboxed console messages from this iframe instance
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const payload = event.data;
      if (!payload || payload.source !== 'toolout-playground') return;
      setConsoleLogs((prev) => {
        const entry: ConsoleEntry = {
          id: Date.now() + Math.random(),
          level: payload.level === 'error' ? 'error' : payload.level === 'warn' ? 'warn' : 'log',
          message: String(payload.message ?? ''),
        };
        return [...prev, entry].slice(-6);
      });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const currentPreset = PRESETS.find((p) => p.id === activePresetId) || defaultPreset;
  const isDirty =
    html !== currentPreset.html ||
    css !== currentPreset.css ||
    js !== currentPreset.js;

  const applyPreset = (preset: PlaygroundPreset) => {
    setActivePresetId(preset.id);
    setHtml(preset.html);
    setCss(preset.css);
    setJs(preset.js);
    setCommittedState({ html: preset.html, css: preset.css, js: preset.js });
    setConsoleLogs([]);
    setRunId((n) => n + 1);
    setPendingPreset(null);
  };

  const handleSelectPreset = (presetId: string) => {
    const target = PRESETS.find((p) => p.id === presetId);
    if (!target) return;
    if (isDirty) {
      setPendingPreset(target);
      return;
    }
    applyPreset(target);
  };

  const handleManualRun = () => {
    setConsoleLogs([]);
    setCommittedState({ html, css, js });
    setRunId((n) => n + 1);
  };

  const activeCode = activeLang === 'html' ? html : activeLang === 'css' ? css : js;
  const setActiveCode = (value: string) => {
    if (activeLang === 'html') setHtml(value);
    else if (activeLang === 'css') setCss(value);
    else setJs(value);
  };

  const handleCopyCode = () => {
    const bundle = `<!-- HTML -->\n${html}\n\n/* CSS */\n<style>\n${css}\n</style>\n\n// JavaScript\n<script>\n${js}\n</script>`;
    navigator.clipboard.writeText(bundle);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleManualRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = activeCode.slice(0, start) + '  ' + activeCode.slice(end);
      setActiveCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const codeLines = useMemo(() => activeCode.split('\n'), [activeCode]);
  const compiledDoc = useMemo(
    () => buildSandboxDocument(committedState.html, committedState.css, committedState.js, runId),
    [committedState, runId]
  );

  const errorCount = consoleLogs.filter((l) => l.level === 'error').length;
  const visibleLogs = consoleLogs.slice(-3);

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Developer', href: '/tools' },
        { label: 'Code Playground' },
      ]}
      eyebrow="DEVELOPER TOOL · FRONTEND SANDBOX"
      title="Interactive Code Playground."
      italicTitleWord="Playground."
      description="Prototype UI components, test modern CSS layouts, and run JavaScript interactively inside an isolated browser sandbox with zero setup."
      processingMode="client"
      presets={PRESETS.map((p) => ({ id: p.id, label: p.label }))}
      activePresetId={activePresetId}
      onSelectPreset={handleSelectPreset}
      workspace={
        <div className="space-y-4">
          {pendingPreset && (
            <div
              role="alertdialog"
              aria-live="polite"
              aria-label="Confirm preset change"
              className="p-4 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--warning-soft)] flex flex-wrap items-center justify-between gap-3"
              style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
            >
              <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text)]">
                <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0" aria-hidden="true" />
                <span>
                  You have unsaved edits. Replace current HTML/CSS/JS with the{' '}
                  <strong>{pendingPreset.label}</strong> preset?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingPreset(null)}
                  className="editorial-btn-secondary px-3.5 py-1.5 rounded-xl text-[13px] cursor-pointer"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(pendingPreset)}
                  className="editorial-btn-primary px-3.5 py-1.5 rounded-xl text-[13px] cursor-pointer"
                >
                  Replace code
                </button>
              </div>
            </div>
          )}

          {/* Framed 2-pane workspace */}
          <div className="editorial-framed-workspace">
            {/* Tablet/Mobile sticky view switcher */}
            <div className="lg:hidden sticky top-[64px] z-20 flex items-center gap-2 p-2.5 bg-[var(--surface)] border-b-[1.5px] border-[var(--border)]">
              <button
                type="button"
                onClick={() => setMobilePane('code')}
                aria-pressed={mobilePane === 'code'}
                className={`flex-1 py-2 px-3 rounded-xl text-[13.5px] font-semibold border-[1.5px] transition-all cursor-pointer ${
                  mobilePane === 'code'
                    ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--border)]'
                    : 'bg-[var(--surface-2)] text-[var(--text)] border-transparent'
                }`}
              >
                Code
              </button>
              <button
                type="button"
                onClick={() => {
                  handleManualRun();
                  setMobilePane('preview');
                }}
                aria-pressed={mobilePane === 'preview'}
                className={`flex-1 py-2 px-3 rounded-xl text-[13.5px] font-semibold border-[1.5px] transition-all cursor-pointer ${
                  mobilePane === 'preview'
                    ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--border)]'
                    : 'bg-[var(--surface-2)] text-[var(--text)] border-transparent'
                }`}
              >
                Preview
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x-[1.5px] lg:divide-[var(--border)] min-w-0">
              {/* LEFT PANE: Source Editor */}
              <div
                className={`${
                  mobilePane === 'code' ? 'flex' : 'hidden lg:flex'
                } flex-col min-w-0`}
              >
                {/* 54px Toolbar */}
                <div className="editorial-pane-toolbar">
                  <div role="tablist" aria-label="Editor file language" className="flex items-center gap-1.5">
                    {(['html', 'css', 'js'] as CodeLang[]).map((lang) => {
                      const isActive = activeLang === lang;
                      return (
                        <button
                          key={lang}
                          role="tab"
                          type="button"
                          aria-selected={isActive}
                          onClick={() => setActiveLang(lang)}
                          className={`px-3 py-1.5 rounded-lg text-[13px] font-mono uppercase transition-all cursor-pointer border-[1.5px] ${
                            isActive
                              ? 'bg-[var(--surface-2)] border-[var(--border)] font-bold text-[var(--text)] shadow-[1px_1px_0_var(--shadow-hard)]'
                              : 'border-transparent text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]'
                          }`}
                        >
                          {lang}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy code</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleManualRun}
                      title="Run code (Ctrl+Enter or Cmd+Enter)"
                      aria-label="Run code (Ctrl+Enter or Cmd+Enter)"
                      className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>Run</span>
                      <span className="hidden sm:inline font-mono text-[12px] opacity-90 border-l border-current/25 pl-1.5 ml-0.5">
                        ⌘↵
                      </span>
                    </button>
                  </div>
                </div>

                {/* Code Editor Area (self-contained horizontal & vertical scroll, >= 320px height) */}
                <div className="relative flex-1 min-w-0 min-h-[320px] lg:h-[460px] bg-[var(--input)] overflow-auto">
                  <div className="min-w-full w-max flex items-stretch min-h-full">
                    <div
                      aria-hidden="true"
                      className="sticky left-0 z-10 select-none text-right px-3 py-4 font-mono text-[13.5px] leading-[1.85] text-[var(--text-3)] bg-[var(--surface-2)] border-r border-[var(--border-soft)] shrink-0"
                    >
                      {codeLines.map((_, idx) => (
                        <div key={idx}>{idx + 1}</div>
                      ))}
                    </div>

                    <div className="relative flex-1 min-w-[240px] grid">
                      <pre
                        aria-hidden="true"
                        className="col-start-1 row-start-1 m-0 p-4 font-mono text-[13.5px] leading-[1.85] whitespace-pre pointer-events-none text-[var(--text)]"
                        style={{ tabSize: 2, fontVariantLigatures: 'none' }}
                      >
                        <code>
                          {codeLines.map((line, i) => (
                            <React.Fragment key={i}>
                              {tokenizeLine(line, activeLang)}
                              {i < codeLines.length - 1 ? '\n' : null}
                            </React.Fragment>
                          ))}
                        </code>
                      </pre>

                      <textarea
                        value={activeCode}
                        onChange={(e) => setActiveCode(e.target.value)}
                        onKeyDown={handleEditorKeyDown}
                        aria-label={`${activeLang.toUpperCase()} code editor`}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoCorrect="off"
                        wrap="off"
                        className="col-start-1 row-start-1 w-full h-full min-h-[320px] m-0 p-4 font-mono text-[13.5px] leading-[1.85] whitespace-pre overflow-hidden bg-transparent text-transparent caret-[var(--text)] border-0 resize-none outline-none focus:ring-0"
                        style={{ tabSize: 2, fontVariantLigatures: 'none' }}
                      />
                    </div>
                  </div>
                </div>

                {/* 44px Console Status Strip */}
                <div className="editorial-pane-status flex-col items-stretch">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 font-mono text-[12.5px] font-medium text-[var(--text)]">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          errorCount > 0 ? 'bg-[var(--danger)]' : 'bg-[var(--success)]'
                        }`}
                        aria-hidden="true"
                      />
                      <Terminal className="w-3.5 h-3.5 text-[var(--text-2)]" aria-hidden="true" />
                      <span>
                        Console · {errorCount} {errorCount === 1 ? 'error' : 'errors'}
                      </span>
                    </div>

                    {consoleLogs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setConsoleLogs([])}
                        className="theme-link inline-flex items-center gap-1 text-xs font-semibold cursor-pointer bg-transparent border-0 p-0"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>

                  {visibleLogs.length > 0 && (
                    <div
                      aria-live="polite"
                      className="mt-2 pt-2 border-t border-[var(--border-soft)] space-y-1 font-mono text-xs"
                    >
                      {visibleLogs.map((entry) => (
                        <div
                          key={entry.id}
                          className={`truncate ${
                            entry.level === 'error'
                              ? 'text-[var(--danger)] font-semibold'
                              : entry.level === 'warn'
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--text-2)]'
                          }`}
                        >
                          <span className="mr-1.5 text-[var(--text-3)]">›</span>
                          {entry.message}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT PANE: Live Preview */}
              <div
                className={`${
                  mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
                } flex-col min-w-0`}
              >
                {/* 54px Toolbar */}
                <div className="editorial-pane-toolbar">
                  <span className="text-[14px] font-semibold text-[var(--text)] inline-flex items-center gap-2">
                    <Play className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Live preview</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setAutoRefresh((v) => !v)}
                    aria-pressed={autoRefresh}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] text-[12.5px] font-medium text-[var(--text)] cursor-pointer hover:border-[var(--border)]"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        autoRefresh ? 'bg-[var(--success)]' : 'bg-[var(--text-3)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{autoRefresh ? 'Auto-refresh on' : 'Auto-refresh off'}</span>
                  </button>
                </div>

                {/* Pastel Marigold Stage wrapping the sandboxed iframe */}
                <div className="flex-1 bg-[var(--art-marigold)] p-4 sm:p-5 flex flex-col min-h-[320px] lg:min-h-[460px]">
                  <div
                    className="flex-1 w-full rounded-[14px] border-[1.5px] border-[var(--border)] overflow-hidden bg-[var(--input)] flex flex-col"
                    style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                  >
                    <iframe
                      ref={iframeRef}
                      title="Live preview sandbox"
                      srcDoc={compiledDoc}
                      sandbox="allow-scripts"
                      className="w-full flex-1 min-h-[300px] border-0 block bg-transparent"
                    />
                  </div>
                </div>

                {/* 44px Status Strip */}
                <div className="editorial-pane-status">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                    <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                    <span>Sandboxed iframe · 100% private</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--text-3)]">
                    sandbox=&quot;allow-scripts&quot;
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Interactive Frontend Web Prototyping"
      whyUseIntro="Testing UI ideas, validating layout responsiveness, or debugging isolated JavaScript algorithms should not require launching heavy local bundlers like Vite or Webpack. ToolOut's Code Playground provides an instant, zero-setup scratchpad for frontend experimentation."
      whyUseFeatures={[
        {
          title: 'Real-Time Hot Rendering',
          description:
            'Changes made to the HTML, CSS, or JavaScript editor panes immediately update the live sandboxed viewport without full page refreshes, providing instant visual feedback.',
        },
        {
          title: 'Isolated Client Sandbox',
          description:
            'Execution is safely scoped inside an HTML5 iframe sandbox (allow-scripts without allow-same-origin). Your host session cookies and tokens stay protected.',
        },
        {
          title: 'Zero Dependencies',
          description:
            'Pure standard web technologies (HTML5 DOM, CSS3 specifications, and ECMAScript) work directly without Node.js installations or bundler configuration.',
        },
      ]}
      idealWorkflowsTitle="Ideal Engineering Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'CSS UI Component Sandboxing',
          description:
            'Fine-tune button states, responsive grids, custom properties, and focus interactions cleanly before moving code into production.',
        },
        {
          title: 'JavaScript Algorithm Verification',
          description:
            'Test string parsing routines, regular expressions, DOM listeners, and array transformations with immediate console feedback.',
        },
        {
          title: 'Technical Interview Preparation',
          description:
            'Practice classic frontend interview prompts and semantic markup exercises inside a clean, distraction-free browser workspace.',
        },
      ]}
      faqs={[
        {
          question: 'How does the in-browser code execution sandbox work?',
          answer:
            'The playground embeds an isolated iframe with restricted sandbox attributes (allow-scripts). Your HTML, CSS styles, and JavaScript scripts are synthesized and rendered in real time without executing arbitrary server-side code.',
        },
        {
          question: 'Can I test modern CSS features like Flexbox and CSS Grid?',
          answer:
            'Yes. The preview uses your native browser engine, supporting CSS Grid, Flexbox, CSS Variables (Custom Properties), animations, media queries, and Container Queries.',
        },
        {
          question: 'Can I import external CSS or JavaScript libraries?',
          answer:
            'Yes. You can include CDN link or script tags directly inside the HTML pane.',
        },
        {
          question: 'Is my prototype code saved across browser refreshes?',
          answer:
            'Your code is automatically saved to your browser local storage so you do not lose your work when refreshing the tab or navigating away.',
        },
      ]}
      relatedToolIds={['dev-utils', 'json-to-ts', 'diff-checker']}
    />
  );
}
