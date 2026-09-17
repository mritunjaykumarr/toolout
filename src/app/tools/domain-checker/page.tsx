"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Globe, Search, Clock, Calendar, Server, ShieldCheck,
  AlertCircle, Check, Copy, RefreshCw, Zap
} from "lucide-react";
import type { DomainLookupResult } from "@/lib/domainLookupCore";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

export default function DomainCheckerPage() {
  const [domainInput, setDomainInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DomainLookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const sampleDomains = ["google.com", "github.com", "cloudflare.com", "toolout.online", "openai.com"];

  const handleLookup = async (target?: string) => {
    const domain = (target || domainInput).trim();
    if (!domain) {
      setError("Please enter a domain name (e.g. example.com).");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/domain-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Lookup failed.");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || "Unable to query domain registrar records.");
    } finally {
      setLoading(false);
    }
  };

  const copyResultJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="tool-screen">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-slate-200">Domain WHOIS Checker</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Globe className="w-3.5 h-3.5" />
          <span>Web &amp; Domain Protocol</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Domain WHOIS &amp; DNS Checker
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Check domain registration details, authoritative registrars, expiration dates, and DNS nameservers via official IANA RDAP standards.
        </p>
      </div>

      {/* Main Search Input */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 max-w-3xl mb-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={domainInput}
              onChange={e => setDomainInput(e.target.value)}
              placeholder="Enter domain name (e.g. github.com, toolout.online)"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-white/30"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-sm font-bold shadow-lg shadow-sky-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin text-slate-950" /> : <Search className="w-4 h-4 text-slate-950" />}
            <span>{loading ? "Querying..." : "Inspect Domain"}</span>
          </button>
        </form>

        {/* Quick Samples */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Quick test:</span>
          {sampleDomains.map(sample => (
            <button
              key={sample}
              onClick={() => {
                setDomainInput(sample);
                handleLookup(sample);
              }}
              className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-sky-500/10 hover:text-sky-300 text-slate-300 border border-white/10 hover:border-sky-500/30 transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 max-w-3xl mb-8 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Progress State */}
      {loading && (
        <div className="p-8 rounded-2xl border border-sky-500/30 bg-sky-500/5 max-w-3xl mb-8 flex flex-col items-center justify-center text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
          <p className="text-sm font-semibold text-white">Querying Authoritative IANA RDAP Servers...</p>
          <p className="text-xs text-slate-400">Retrieving registrar records, DNS nameservers, and certificate lifecycle data.</p>
        </div>
      )}

      {/* Empty State when no query has been run yet */}
      {!result && !error && !loading && (
        <div className="max-w-3xl mb-8">
          <EmptyState
            icon={Globe}
            badge="WHOIS & DNS Records"
            title="Results will appear here"
            description="Enter a domain name above or click one of the quick test presets to inspect authoritative registrar details, expiration timestamps, and DNS nameservers."
          />
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 md:p-8 max-w-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1">Queried Domain</div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span>{result.domain}</span>
                {result.cached && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-zinc-300 border border-white/10 font-mono">
                    Cached
                  </span>
                )}
              </h2>
            </div>
            <button
              onClick={copyResultJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-medium text-zinc-300 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-zinc-200" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied JSON" : "Copy JSON"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
              <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                <span>Authoritative Registrar</span>
              </div>
              <div className="font-semibold text-white text-sm">
                {result.registrar || "Not disclosed"}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
              <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>Expiry Date</span>
              </div>
              <div className="font-semibold text-white text-sm">
                {result.expiryDate ? new Date(result.expiryDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "Unavailable"}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
              <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                <span>Registration Date</span>
              </div>
              <div className="font-semibold text-white text-sm">
                {result.registrationDate ? new Date(result.registrationDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "Unavailable"}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#111111] border border-white/10">
              <div className="text-xs text-zinc-400 mb-1 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
                <span>Last Record Update</span>
              </div>
              <div className="font-semibold text-white text-sm">
                {result.updatedDate ? new Date(result.updatedDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "Unavailable"}
              </div>
            </div>
          </div>

          {/* Nameservers List */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-zinc-400" />
              <span>Configured DNS Nameservers ({result.nameservers.length})</span>
            </div>
            <div className="space-y-1.5">
              {result.nameservers.length > 0 ? (
                result.nameservers.map((ns, idx) => (
                  <div key={idx} className="px-3 py-2 rounded-lg bg-[#111111] border border-white/10 font-mono text-xs text-zinc-300">
                    {ns}
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-500 italic">No nameserver records disclosed.</div>
              )}
            </div>
          </div>

          {/* Domain Status Flags */}
          {result.status.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                Domain Status Flags
              </div>
              <div className="flex flex-wrap gap-2">
                {result.status.map((st, i) => (
                  <span key={i} className="text-xs font-mono px-2.5 py-1 rounded bg-[#111111] border border-white/10 text-zinc-300">
                    {st}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
