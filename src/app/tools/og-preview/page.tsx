"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check, Globe, RefreshCw, Eye, Sparkles } from "lucide-react";
import AdSlot from "@/components/AdSlot";

export default function OgPreviewPage() {
  const [title, setTitle] = useState("ToolOut — Next-Gen Developer Utilities Suite");
  const [description, setDescription] = useState("Free, lightning-fast developer utilities: OpenGraph visualizer, JSON to TypeScript generator, UUID v4 generator, and Domain WHOIS lookup.");
  const [image, setImage] = useState("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80");
  const [url, setUrl] = useState("https://toolout.online");
  const [siteName, setSiteName] = useState("ToolOut");
  const [copied, setCopied] = useState(false);
  const [previewTab, setPreviewTab] = useState<"twitter" | "facebook" | "discord">("twitter");

  const generatedHtml = `<!-- Primary Meta Tags -->
<title>${title}</title>
<meta name="title" content="${title}" />
<meta name="description" content="${description}" />

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:image" content="${image}" />
<meta property="og:site_name" content="${siteName}" />

<!-- Twitter / X Card -->
<meta property="twitter:card" content="summary_large_image" />
<meta property="twitter:url" content="${url}" />
<meta property="twitter:title" content="${title}" />
<meta property="twitter:description" content="${description}" />
<meta property="twitter:image" content="${image}" />`;

  const copyTags = () => {
    navigator.clipboard.writeText(generatedHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-slate-200">OpenGraph Previewer</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Globe className="w-3.5 h-3.5" />
          <span>SEO &amp; Social Meta Generator</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          OpenGraph Social Card Studio
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Craft, test, and instantly generate pixel-perfect OpenGraph and Twitter/X metadata tags for your website.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Inputs Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Metadata Parameters</h2>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Page Title</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white text-sm focus:outline-none focus:border-white/30"
                placeholder="My Awesome Website"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Meta Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white text-sm focus:outline-none focus:border-white/30"
                placeholder="A brief summary of your webpage..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Social Share Image URL (1200x630)</label>
              <input
                type="text"
                value={image}
                onChange={e => setImage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white text-sm focus:outline-none focus:border-white/30"
                placeholder="https://example.com/og-image.png"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Canonical URL</label>
                <input
                  type="text"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white text-sm focus:outline-none focus:border-white/30"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Site Name</label>
                <input
                  type="text"
                  value={siteName}
                  onChange={e => setSiteName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#111111] border border-white/10 text-white text-sm focus:outline-none focus:border-white/30"
                  placeholder="Brand or App Name"
                />
              </div>
            </div>
          </div>

          {/* Generated HTML Block */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Generated HTML Meta Tags</h3>
              <button
                onClick={copyTags}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-medium transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy HTML"}</span>
              </button>
            </div>
            <pre className="p-4 rounded-lg bg-[#0e0e0e] border border-white/10 text-xs font-mono text-zinc-300 overflow-x-auto max-h-56">
              <code>{generatedHtml}</code>
            </pre>
          </div>
        </div>

        {/* Right Preview Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Live Visual Simulation</h2>
              <div className="flex gap-1 bg-white/[0.04] border border-white/10 p-1 rounded-lg text-xs font-medium">
                <button
                  onClick={() => setPreviewTab("twitter")}
                  className={`px-3 py-1 rounded-md transition-colors ${previewTab === "twitter" ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"}`}
                >
                  Twitter / X
                </button>
                <button
                  onClick={() => setPreviewTab("facebook")}
                  className={`px-3 py-1 rounded-md transition-colors ${previewTab === "facebook" ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"}`}
                >
                  Facebook / LinkedIn
                </button>
                <button
                  onClick={() => setPreviewTab("discord")}
                  className={`px-3 py-1 rounded-md transition-colors ${previewTab === "discord" ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"}`}
                >
                  Discord Embed
                </button>
              </div>
            </div>

            {/* Preview Canvas */}
            <div className="p-4 rounded-xl bg-black border border-white/10">
              
              {/* Twitter / X Card Style */}
              {previewTab === "twitter" && (
                <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-slate-700/60 bg-black text-white shadow-xl">
                  {image ? (
                    <div className="h-52 w-full overflow-hidden bg-slate-900 relative">
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[11px] font-mono text-slate-300">
                        {new URL(url || "https://example.com").hostname}
                      </div>
                    </div>
                  ) : null}
                  <div className="p-3.5">
                    <h4 className="font-bold text-sm text-slate-100 line-clamp-1 mb-1">{title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mb-2 leading-relaxed">{description}</p>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                      <span>🔗</span>
                      <span>{url}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Facebook / LinkedIn Style */}
              {previewTab === "facebook" && (
                <div className="max-w-md mx-auto rounded-xl overflow-hidden border border-slate-700/60 bg-[#1e232d] text-white shadow-xl">
                  {image ? (
                    <div className="h-52 w-full overflow-hidden bg-slate-900">
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : null}
                  <div className="p-3 bg-[#181c24]">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono mb-0.5">
                      {new URL(url || "https://example.com").hostname}
                    </div>
                    <h4 className="font-bold text-sm text-slate-100 line-clamp-1 mb-1">{title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{description}</p>
                  </div>
                </div>
              )}

              {/* Discord Style */}
              {previewTab === "discord" && (
                <div className="max-w-md mx-auto rounded-lg border-l-4 border-l-indigo-500 bg-[#2b2d31] p-3.5 text-white shadow-xl">
                  <div className="text-[11px] text-slate-400 mb-1">{siteName}</div>
                  <h4 className="font-bold text-sm text-indigo-400 hover:underline line-clamp-1 mb-1.5 cursor-pointer">{title}</h4>
                  <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-3">{description}</p>
                  {image && (
                    <div className="h-44 w-full rounded-md overflow-hidden bg-slate-900">
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
