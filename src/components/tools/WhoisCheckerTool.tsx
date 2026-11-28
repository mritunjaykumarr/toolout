'use client';

import React, { useMemo, useState } from 'react';
import {
  Globe,
  Search,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  Server,
  Calendar,
  ShieldCheck,
  Database,
  ArrowRight,
} from 'lucide-react';
import { ToolShell, Badge } from '@/components/tool-shell';
import type { DomainLookupResult } from '@/lib/domainLookupCore';

const SAMPLE_DOMAINS = [
  'google.com',
  'github.com',
  'cloudflare.com',
  'toolout.online',
  'openai.com',
];

function validateDomainCandidate(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, '')
    .split(/[/?#]/)[0]
    .split(':')[0]
    .replace(/^\.+|\.+$/g, '')
    .replace(/^www\./, '');

  if (!cleaned) return null;
  if (cleaned.length > 253) return 'Domain name exceeds 253 characters.';
  const domainRegex =
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9]{2,59})$/i;
  if (!domainRegex.test(cleaned)) {
    return 'Enter a valid domain such as toolout.online or github.com.';
  }
  return null;
}

function formatDateDisplay(iso: string | null): string {
  if (!iso) return 'Not disclosed';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Not disclosed';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function computeLifecycleMetrics(
  registrationDate: string | null,
  expiryDate: string | null
) {
  if (!expiryDate) {
    return null;
  }
  const expMs = new Date(expiryDate).getTime();
  if (Number.isNaN(expMs)) return null;

  const nowMs = Date.now();
  const diffMs = expMs - nowMs;
  const totalDaysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let remainingLabel = '';
  if (totalDaysRemaining < 0) {
    remainingLabel = `Expired ${Math.abs(totalDaysRemaining)} days ago`;
  } else if (totalDaysRemaining === 0) {
    remainingLabel = 'Expires today';
  } else if (totalDaysRemaining < 30) {
    remainingLabel = `Expires in ${totalDaysRemaining} ${
      totalDaysRemaining === 1 ? 'day' : 'days'
    }`;
  } else {
    const months = Math.floor(totalDaysRemaining / 30);
    const days = totalDaysRemaining % 30;
    if (months >= 12) {
      const years = Math.floor(months / 12);
      const remMonths = months % 12;
      remainingLabel =
        remMonths > 0
          ? `Expires in ${years} ${years === 1 ? 'year' : 'years'}, ${remMonths} ${
              remMonths === 1 ? 'month' : 'months'
            }`
          : `Expires in ${years} ${years === 1 ? 'year' : 'years'}`;
    } else {
      remainingLabel =
        days > 0
          ? `Expires in ${months} ${months === 1 ? 'month' : 'months'}, ${days} ${
              days === 1 ? 'day' : 'days'
            }`
          : `Expires in ${months} ${months === 1 ? 'month' : 'months'}`;
    }
  }

  let progressPct = 0;
  if (registrationDate) {
    const regMs = new Date(registrationDate).getTime();
    if (!Number.isNaN(regMs) && expMs > regMs) {
      progressPct = Math.min(
        100,
        Math.max(0, Math.round(((nowMs - regMs) / (expMs - regMs)) * 100))
      );
    }
  }

  const tone: 'success' | 'warning' | 'danger' =
    totalDaysRemaining <= 30
      ? 'danger'
      : totalDaysRemaining <= 90
      ? 'warning'
      : 'success';

  return {
    remainingLabel,
    totalDaysRemaining,
    progressPct,
    tone,
  };
}

export default function WhoisCheckerTool() {
  const [domainInput, setDomainInput] = useState('');
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DomainLookupResult | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [activeDnsTab, setActiveDnsTab] = useState<'ns' | 'records'>('ns');

  const handleInputChange = (val: string) => {
    setDomainInput(val);
    setSubmitError(null);
    if (val.trim().length > 0 && val.includes('.')) {
      setInlineError(validateDomainCandidate(val));
    } else if (val.trim().length === 0) {
      setInlineError(null);
    } else {
      setInlineError(null);
    }
  };

  const handleLookup = async (target?: string) => {
    const raw = (target ?? domainInput).trim();
    if (!raw) {
      setInlineError('Enter a domain name such as toolout.online or github.com.');
      return;
    }
    const validationErr = validateDomainCandidate(raw);
    if (validationErr) {
      setInlineError(validationErr);
      return;
    }

    setInlineError(null);
    setSubmitError(null);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/domain-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: raw }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'RDAP lookup failed.');
      }

      setResult(data);
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to query authoritative RDAP records.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleClear = () => {
    setDomainInput('');
    setInlineError(null);
    setSubmitError(null);
    setResult(null);
  };

  const lifecycle = useMemo(
    () =>
      result
        ? computeLifecycleMetrics(result.registrationDate, result.expiryDate)
        : null,
    [result]
  );

  const dnsRecords = result?.dnsRecords || { a: [], aaaa: [], mx: [], txt: [] };

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Web', href: '/tools' },
        { label: 'Domain WHOIS & DNS Checker' },
      ]}
      eyebrow="WEB & DOMAIN · IANA RDAP & DNS"
      title="Inspect domain ownership & DNS."
      italicTitleWord="ownership & DNS."
      description="Check domain registration ownership, authoritative IANA RDAP lifecycle dates, EPP lock status, DNSSEC delegation, nameservers, and live DNS records."
      processingMode="server"
      trustItems={['Live IANA RDAP & DNS', 'Authoritative registry data', 'Free forever']}
      workspace={
        <div className="space-y-6">
          {/* Search Card */}
          <div
            className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7"
            style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLookup();
              }}
              noValidate
              className="flex flex-col sm:flex-row gap-3 items-stretch"
            >
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-3)] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="whois-domain-input"
                  type="text"
                  value={domainInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onBlur={() => {
                    if (domainInput.trim()) {
                      setInlineError(validateDomainCandidate(domainInput));
                    }
                  }}
                  placeholder="Enter domain name (e.g. toolout.online)"
                  aria-label="Domain name to inspect"
                  aria-invalid={Boolean(inlineError)}
                  aria-describedby={inlineError ? 'whois-domain-error' : undefined}
                  className="w-full h-[60px] pl-12 pr-4 rounded-[14px] bg-[var(--input)] border-[1.5px] border-[var(--border)] font-mono text-base sm:text-lg text-[var(--text)] placeholder:text-[var(--text-3)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="editorial-btn-primary h-[60px] px-7 rounded-[14px] text-[15px] font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Querying...</span>
                  </>
                ) : (
                  <>
                    <span>Inspect domain</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {/* Inline live domain validation */}
            <div role="status" aria-live="polite" className="min-h-[20px] mt-2">
              {inlineError && (
                <p
                  id="whois-domain-error"
                  className="text-sm font-medium text-[var(--danger)] flex items-center gap-1.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{inlineError}</span>
                </p>
              )}
            </div>

            {/* Quick test dotted-underline links */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-[var(--text-2)] font-medium">Quick test:</span>
                {SAMPLE_DOMAINS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setDomainInput(sample);
                      handleLookup(sample);
                    }}
                    className="font-mono text-[13.5px] text-[var(--text)] hover:text-[var(--accent)] border-b-[1.5px] border-dotted border-[var(--border)] bg-transparent p-0 pb-0.5 cursor-pointer transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {(domainInput || result) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="theme-link text-[13px] font-semibold cursor-pointer bg-transparent border-0 p-0"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* API Error State */}
          {submitError && (
            <div
              role="alert"
              className="p-5 rounded-2xl border-[1.5px] border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)] flex items-start gap-3 text-sm font-medium"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div
              className="editorial-framed-workspace p-10 flex flex-col items-center justify-center text-center space-y-3"
              aria-live="polite"
            >
              <RefreshCw className="w-8 h-8 text-[var(--accent)] animate-spin" aria-hidden="true" />
              <p className="text-base font-semibold text-[var(--text)]">
                Querying authoritative IANA RDAP &amp; DNS resolvers...
              </p>
              <p className="text-sm text-[var(--text-2)] max-w-md">
                Fetching registrar ownership, EPP status codes, expiration lifecycle, and nameserver records.
              </p>
            </div>
          )}

          {/* Meaningful Empty State */}
          {!result && !submitError && !loading && (
            <div className="editorial-framed-workspace">
              <div
                className="p-6 sm:p-8 border-b-[1.5px] border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{ backgroundColor: 'var(--art-marigold)' }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)] flex items-center justify-center shrink-0"
                    style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
                    aria-hidden="true"
                  >
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h2
                      className="text-2xl sm:text-3xl font-normal text-[var(--text)] leading-tight"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      Ready for live RDAP &amp; DNS inspection
                    </h2>
                    <p className="text-sm text-[var(--text-2)] mt-1 max-w-xl">
                      Enter any root domain above or select a quick-test sample to retrieve live registrar ownership and authoritative DNS records.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y-[1.5px] md:divide-y-0 md:divide-x-[1.5px] divide-[var(--border-soft)] bg-[var(--surface)]">
                <div className="p-5 sm:p-6">
                  <span className="font-mono text-xs font-bold text-[var(--accent)] uppercase tracking-wider block mb-2">
                    01 · Registrar &amp; Dates
                  </span>
                  <h3 className="text-base font-semibold text-[var(--text)] mb-1">
                    Lifecycle Timeline
                  </h3>
                  <p className="text-sm text-[var(--text-2)] leading-relaxed">
                    Inspect creation timestamp, latest update, expiry date, registry domain handle, and real-time remaining validity.
                  </p>
                </div>

                <div className="p-5 sm:p-6">
                  <span className="font-mono text-xs font-bold text-[var(--accent)] uppercase tracking-wider block mb-2">
                    02 · Security &amp; EPP
                  </span>
                  <h3 className="text-base font-semibold text-[var(--text)] mb-1">
                    Locks &amp; DNSSEC
                  </h3>
                  <p className="text-sm text-[var(--text-2)] leading-relaxed">
                    Verify EPP transfer protection flags such as clientTransferProhibited alongside signed DNSSEC delegation status.
                  </p>
                </div>

                <div className="p-5 sm:p-6">
                  <span className="font-mono text-xs font-bold text-[var(--accent)] uppercase tracking-wider block mb-2">
                    03 · Authoritative DNS
                  </span>
                  <h3 className="text-base font-semibold text-[var(--text)] mb-1">
                    Nameservers &amp; Records
                  </h3>
                  <p className="text-sm text-[var(--text-2)] leading-relaxed">
                    Inspect configured NS servers alongside resolved A, AAAA, MX, and TXT records with one-click JSON export.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Result State: 2-Column Framed Card (stacks cleanly on mobile) */}
          {result && (
            <div className="editorial-framed-workspace">
              {/* 54px Top Toolbar */}
              <div className="editorial-pane-toolbar">
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[var(--text)]">
                    Authoritative RDAP &amp; DNS Report
                  </span>
                  {result.cached && (
                    <Badge variant="neutral" size="sm">
                      Cached
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <button
                    type="button"
                    onClick={() => handleLookup(result.domain)}
                    className="theme-link text-[13px] font-semibold cursor-pointer bg-transparent border-0 p-0"
                  >
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] cursor-pointer"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                        <span>Copied JSON</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 2 Columns with 1.5px ink divider */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y-[1.5px] lg:divide-y-0 lg:divide-x-[1.5px] divide-[var(--border)] min-w-0">
                {/* LEFT SUMMARY CARD */}
                <div className="lg:col-span-7 p-5 sm:p-7 space-y-6 min-w-0">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-[0.12em] text-[var(--text-3)] mb-2">
                      Queried Domain
                    </div>
                    <h2
                      className="text-[clamp(2.2rem,4.5vw,3.25rem)] font-normal text-[var(--text)] leading-[1.05] break-all mb-4"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {result.domain}
                    </h2>

                    {/* Status Chips: Registered in green + EPP statuses neutral */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="success" size="sm">
                        Registered
                      </Badge>
                      {result.status.map((st, idx) => (
                        <Badge key={idx} variant="neutral" size="sm" className="font-mono lowercase">
                          {st}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Registration-Period Progress Bar */}
                  {lifecycle && (
                    <div className="p-4 sm:p-5 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-semibold text-[var(--text)] inline-flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[var(--text-2)]" aria-hidden="true" />
                          <span>Registration Lifecycle</span>
                        </span>
                        <span
                          className={`font-mono font-bold text-[13px] ${
                            lifecycle.tone === 'danger'
                              ? 'text-[var(--danger)]'
                              : lifecycle.tone === 'warning'
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--success)]'
                          }`}
                        >
                          {lifecycle.remainingLabel}
                        </span>
                      </div>

                      <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={lifecycle.progressPct}
                        aria-label="Registration term elapsed"
                        className="w-full h-3 rounded-full bg-[var(--input)] border border-[var(--border)] overflow-hidden"
                      >
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${lifecycle.progressPct}%`,
                            backgroundColor:
                              lifecycle.tone === 'danger'
                                ? 'var(--danger)'
                                : lifecycle.tone === 'warning'
                                ? 'var(--warning)'
                                : 'var(--success)',
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono text-[var(--text-3)]">
                        <span>Created: {formatDateDisplay(result.registrationDate)}</span>
                        <span>Expires: {formatDateDisplay(result.expiryDate)}</span>
                      </div>
                    </div>
                  )}

                  {/* Facts Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1">
                        Registrar
                      </div>
                      <div className="text-sm font-semibold text-[var(--text)] break-words">
                        {result.registrar || 'Not disclosed'}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1">
                        Registry Domain ID
                      </div>
                      <div className="text-sm font-mono font-semibold text-[var(--text)] break-all">
                        {result.registryDomainId || 'Not disclosed'}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1">
                        Created
                      </div>
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {formatDateDisplay(result.registrationDate)}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1">
                        Last Updated
                      </div>
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {formatDateDisplay(result.updatedDate)}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1">
                        Expires
                      </div>
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {formatDateDisplay(result.expiryDate)}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1">
                        DNSSEC
                      </div>
                      <div className="mt-0.5">
                        {result.dnssec === 'signed' ? (
                          <Badge variant="success" size="sm">
                            Signed
                          </Badge>
                        ) : result.dnssec === 'unsigned' ? (
                          <Badge variant="neutral" size="sm">
                            Unsigned
                          </Badge>
                        ) : (
                          <span className="text-sm font-medium text-[var(--text-2)]">
                            Not disclosed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT CARD: Nameservers & Live DNS Records */}
                <div className="lg:col-span-5 p-5 sm:p-7 space-y-5 bg-[var(--surface)] min-w-0">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-soft)]">
                    <div role="tablist" aria-label="DNS sections" className="flex items-center gap-2">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeDnsTab === 'ns'}
                        onClick={() => setActiveDnsTab('ns')}
                        className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold border-[1.5px] cursor-pointer transition-all ${
                          activeDnsTab === 'ns'
                            ? 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)]'
                            : 'border-transparent text-[var(--text-2)] hover:text-[var(--text)]'
                        }`}
                      >
                        Nameservers ({result.nameservers.length})
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeDnsTab === 'records'}
                        onClick={() => setActiveDnsTab('records')}
                        className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold border-[1.5px] cursor-pointer transition-all ${
                          activeDnsTab === 'records'
                            ? 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)]'
                            : 'border-transparent text-[var(--text-2)] hover:text-[var(--text)]'
                        }`}
                      >
                        DNS Records
                      </button>
                    </div>
                  </div>

                  {activeDnsTab === 'ns' ? (
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--text-3)] flex items-center gap-1.5">
                        <Server className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Authoritative Nameservers</span>
                      </div>

                      {result.nameservers.length > 0 ? (
                        result.nameservers.map((ns, i) => (
                          <div
                            key={i}
                            className="px-3.5 py-2.5 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] font-mono text-[13px] text-[var(--text)] break-all"
                          >
                            {ns}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-[var(--text-2)]">
                          No nameserver hosts disclosed by the registry.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1.5">
                          A &amp; AAAA (Host IP)
                        </div>
                        {dnsRecords.a.length === 0 && dnsRecords.aaaa.length === 0 ? (
                          <p className="text-sm text-[var(--text-2)]">No A/AAAA records found.</p>
                        ) : (
                          <div className="space-y-1.5">
                            {dnsRecords.a.map((ip, idx) => (
                              <div
                                key={`a-${idx}`}
                                className="px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] font-mono text-xs text-[var(--text)] break-all"
                              >
                                <span className="text-[var(--accent)] font-bold mr-2">A</span>
                                {ip}
                              </div>
                            ))}
                            {dnsRecords.aaaa.map((ip, idx) => (
                              <div
                                key={`aaaa-${idx}`}
                                className="px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] font-mono text-xs text-[var(--text)] break-all"
                              >
                                <span className="text-[var(--info)] font-bold mr-2">AAAA</span>
                                {ip}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1.5">
                          MX (Mail Exchange)
                        </div>
                        {dnsRecords.mx.length === 0 ? (
                          <p className="text-sm text-[var(--text-2)]">No MX records found.</p>
                        ) : (
                          <div className="space-y-1.5">
                            {dnsRecords.mx.map((m, idx) => (
                              <div
                                key={idx}
                                className="px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] font-mono text-xs text-[var(--text)] break-all"
                              >
                                <span className="text-[var(--success)] font-bold mr-2">
                                  [{m.priority}]
                                </span>
                                {m.exchange}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-3)] mb-1.5">
                          TXT (SPF / Verification)
                        </div>
                        {dnsRecords.txt.length === 0 ? (
                          <p className="text-sm text-[var(--text-2)]">No TXT records found.</p>
                        ) : (
                          <div className="space-y-1.5 max-h-48 overflow-auto">
                            {dnsRecords.txt.map((txt, idx) => (
                              <div
                                key={idx}
                                className="px-3 py-2 rounded-lg bg-[var(--input)] border border-[var(--border-soft)] font-mono text-xs text-[var(--text)] break-all"
                              >
                                {txt}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 44px Status Strip */}
              <div className="editorial-pane-status">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                  <span>Queried live via IANA RDAP &amp; authoritative DNS</span>
                </span>
                <span className="font-mono text-xs text-[var(--text-3)]">
                  RFC 7483 RDAP JSON
                </span>
              </div>
            </div>
          )}
        </div>
      }
      whyUseTitle="Authoritative Domain & DNS Inspection"
      whyUseIntro="Look up registrar ownership, registration lifecycle dates, EPP transfer locks, DNSSEC state, nameservers, and resolved A, MX, and TXT records from official IANA RDAP registries."
      whyUseFeatures={[
        {
          title: 'Official IANA RDAP Standards',
          description:
            'Queries modern structured RDAP endpoints rather than brittle legacy port-43 text scraping, delivering verified registrar and EPP state.',
        },
        {
          title: 'Lifecycle & Expiration Monitoring',
          description:
            'Computes real remaining validity windows from registry timestamps and flags domains entering the 90-day or 30-day renewal window.',
        },
        {
          title: 'Nameserver & Live DNS Audit',
          description:
            'Inspect configured nameservers alongside active A, AAAA, MX, and TXT records to diagnose DNS propagation and mail routing.',
        },
      ]}
      idealWorkflowsTitle="Ideal Domain & Infrastructure Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Domain Portfolio & Renewal Audits',
          description:
            'Monitor domain expiry windows, transfer-lock status, and authoritative registrar records before critical SSL or DNS renewals.',
        },
        {
          title: 'DNS Migration & Propagation Checks',
          description:
            'Verify updated nameservers, IP targets (A/AAAA), and MX priorities right after moving DNS zones between providers.',
        },
        {
          title: 'SPF & Verification Troubleshooting',
          description:
            'Inspect published TXT records and DNSSEC delegation flags without leaving your browser to fix deliverability or ownership checks.',
        },
      ]}
      faqs={[
        {
          question: 'How does IANA RDAP differ from traditional WHOIS lookups?',
          answer:
            'RDAP (Registration Data Access Protocol, RFC 7483) is the standardized HTTPS JSON successor to plain-text port-43 WHOIS, returning consistent structured fields for registrar, status codes, events, and nameservers.',
        },
        {
          question: 'Why are registrant names or emails hidden on some domains?',
          answer:
            'Following GDPR and ICANN Registration Data Policy rules, registrars redact personal owner contact details by default while still publishing authoritative registrar, dates, EPP flags, and nameservers.',
        },
        {
          question: 'Are WHOIS and DNS queries executed in my browser or on a server?',
          answer:
            'Because browsers cannot directly inspect port-53 DNS records or bypass cross-origin registry restrictions for every TLD RDAP host, queries run securely via ToolOut’s server lookup endpoint against official IANA RDAP and DNS resolvers.',
        },
        {
          question: 'What does clientTransferProhibited mean in the EPP status chips?',
          answer:
            'It is a standard registry transfer lock enabled by your registrar to prevent unauthorized domain transfers until you explicitly unlock the domain.',
        },
      ]}
      relatedToolIds={['og-preview', 'link-shortener', 'dev-utils']}
    />
  );
}
