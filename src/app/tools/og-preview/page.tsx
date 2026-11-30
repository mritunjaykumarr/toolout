"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  Globe,
  Link2,
  Eye,
  Code2,
  ImageOff,
} from "lucide-react";
import { ToolShell, FieldGroup, Input } from "@/components/tool-shell";

const DEFAULTS = {
  title: "ToolOut — Next-Gen Developer Utilities Suite",
  description:
    "Free, lightning-fast developer utilities: OpenGraph visualizer, JSON to TypeScript generator, UUID v4 generator, and Domain WHOIS lookup.",
  image:
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
  url: "https://www.toolout.online",
  siteName: "ToolOut",
};

function getDisplayHost(rawUrl: string): string {
  const candidate = rawUrl.trim() || "https://example.com";
  try {
    return new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`).hostname;
  } catch {
    return "example.com";
  }
}

export default function OgPreviewPage() {
  const [title, setTitle] = useState(DEFAULTS.title);
  const [description, setDescription] = useState(DEFAULTS.description);
  const [image, setImage] = useState(DEFAULTS.image);
  const [url, setUrl] = useState(DEFAULTS.url);
  const [siteName, setSiteName] = useState(DEFAULTS.siteName);
  const [copied, setCopied] = useState(false);
  const [previewTab, setPreviewTab] = useState<"twitter" | "facebook" | "discord">("twitter");
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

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

  const resetDefaults = () => {
    setTitle(DEFAULTS.title);
    setDescription(DEFAULTS.description);
    setImage(DEFAULTS.image);
    setUrl(DEFAULTS.url);
    setSiteName(DEFAULTS.siteName);
    setFailedImageUrl(null);
  };

  const displayHost = getDisplayHost(url);
  const showImage = Boolean(image.trim()) && failedImageUrl !== image;

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Web", href: "/tools" },
        { label: "Social Preview" },
      ]}
      eyebrow="WEB & SEO · OPEN GRAPH STUDIO"
      title="OpenGraph Social Card Studio."
      italicTitleWord="Studio."
      description="Craft, test, and generate pixel-accurate Open Graph and Twitter/X metadata tags for your links in real time."
      processingMode="client"
      trustItems={["Live social card simulator", "No sign-up", "Free forever"]}
      inputsArea={
        <div className="space-y-6 min-w-0">
          {/* Metadata Parameters Card */}
          <div
            className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4 min-w-0"
            style={{ boxShadow: "6px 6px 0 var(--shadow-hard)" }}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-soft)]">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[var(--text)]">
                  Metadata Parameters
                </h2>
              </div>
              <button
                type="button"
                onClick={resetDefaults}
                className="theme-link text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
              >
                Reset sample
              </button>
            </div>

            <FieldGroup
              label="Page Title"
              htmlFor="og-title"
              action={
                <span className="font-mono text-xs text-[var(--text-3)]">
                  {title.length} chars
                </span>
              }
            >
              <Input
                id="og-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Awesome Website"
              />
            </FieldGroup>

            <FieldGroup
              label="Meta Description"
              htmlFor="og-description"
              action={
                <span className="font-mono text-xs text-[var(--text-3)]">
                  {description.length} chars
                </span>
              }
            >
              <textarea
                id="og-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A brief summary of your webpage..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-[var(--input)] text-[var(--text)] border border-[var(--border-soft)] focus:border-[var(--border)] placeholder:text-[var(--text-3)] outline-none focus:ring-2 focus:ring-[var(--focus)] focus:ring-offset-1 transition-all duration-150"
                style={{ boxShadow: "2px 2px 0 var(--border-soft)" }}
              />
            </FieldGroup>

            <FieldGroup
              label="Social Share Image URL (1200x630)"
              htmlFor="og-image"
            >
              <Input
                id="og-image"
                type="url"
                value={image}
                onChange={(e) => {
                  setImage(e.target.value);
                  setFailedImageUrl(null);
                }}
                placeholder="https://example.com/og-image.png"
              />
            </FieldGroup>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FieldGroup label="Canonical URL" htmlFor="og-url">
                <Input
                  id="og-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                />
              </FieldGroup>

              <FieldGroup label="Site Name" htmlFor="og-site-name">
                <Input
                  id="og-site-name"
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="Brand or App Name"
                />
              </FieldGroup>
            </div>
          </div>

          {/* Generated HTML Block */}
          <div className="editorial-framed-workspace">
            <div className="editorial-pane-toolbar">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  Generated HTML Meta Tags
                </h3>
              </div>

              <button
                type="button"
                onClick={copyTags}
                className="editorial-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer ml-auto"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy HTML</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-4 sm:p-5 bg-[var(--input)] overflow-auto max-h-64 min-w-0">
              <pre className="m-0 font-mono text-xs leading-relaxed text-[var(--text)] whitespace-pre select-all">
                <code>{generatedHtml}</code>
              </pre>
            </div>

            <div className="editorial-pane-status">
              <span>Ready to paste inside &lt;head&gt;</span>
              <span className="font-mono text-xs text-[var(--text-3)]">
                OG + Twitter Summary Large Image
              </span>
            </div>
          </div>
        </div>
      }
      previewArea={
        <div className="editorial-framed-workspace">
          <div className="editorial-pane-toolbar">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <Eye className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span>Live Visual Simulation</span>
            </span>

            <div
              role="tablist"
              aria-label="Social platform preview"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] ml-auto"
            >
              {[
                { id: "twitter", label: "Twitter / X" },
                { id: "facebook", label: "Facebook / LinkedIn" },
                { id: "discord", label: "Discord" },
              ].map((tab) => {
                const isSelected = previewTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setPreviewTab(tab.id as "twitter" | "facebook" | "discord")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[var(--accent)] text-[var(--accent-text-on)] border border-[var(--border)] shadow-[1px_1px_0_var(--shadow-hard)]"
                        : "text-[var(--text-2)] hover:text-[var(--text)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pastel Marigold Stage */}
          <div className="p-4 sm:p-6 bg-[var(--art-marigold)] min-w-0">
            {/* Twitter / X Card Style */}
            {previewTab === "twitter" && (
              <div
                className="max-w-md mx-auto rounded-2xl overflow-hidden border-[1.5px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
              >
                <div className="h-48 sm:h-52 w-full overflow-hidden bg-[var(--surface-2)] relative border-b border-[var(--border-soft)] flex items-center justify-center">
                  {showImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt="Social share card preview"
                      onError={() => setFailedImageUrl(image)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-xs text-[var(--text-3)] px-4 text-center">
                      <ImageOff className="w-5 h-5" aria-hidden="true" />
                      <span>Preview image unavailable</span>
                    </div>
                  )}
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--text)]">
                    {displayHost}
                  </div>
                </div>

                <div className="p-4 space-y-1.5 min-w-0">
                  <h4 className="font-bold text-sm text-[var(--text)] line-clamp-1">
                    {title || "Untitled page"}
                  </h4>
                  <p className="text-xs text-[var(--text-2)] line-clamp-2 leading-relaxed">
                    {description || "Add a meta description to preview snippet text."}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-3)] font-mono min-w-0 pt-0.5">
                    <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{url || "https://example.com"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Facebook / LinkedIn Style */}
            {previewTab === "facebook" && (
              <div
                className="max-w-md mx-auto rounded-xl overflow-hidden border-[1.5px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
              >
                <div className="h-48 sm:h-52 w-full overflow-hidden bg-[var(--surface-2)] border-b border-[var(--border-soft)] flex items-center justify-center">
                  {showImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt="Social share card preview"
                      onError={() => setFailedImageUrl(image)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-xs text-[var(--text-3)] px-4 text-center">
                      <ImageOff className="w-5 h-5" aria-hidden="true" />
                      <span>Preview image unavailable</span>
                    </div>
                  )}
                </div>

                <div className="p-3.5 bg-[var(--surface-2)] space-y-1 min-w-0">
                  <div className="text-xs uppercase tracking-wider text-[var(--text-3)] font-mono truncate">
                    {displayHost}
                  </div>
                  <h4 className="font-bold text-sm text-[var(--text)] line-clamp-1">
                    {title || "Untitled page"}
                  </h4>
                  <p className="text-xs text-[var(--text-2)] line-clamp-2 leading-relaxed">
                    {description || "Add a meta description to preview snippet text."}
                  </p>
                </div>
              </div>
            )}

            {/* Discord Embed Style */}
            {previewTab === "discord" && (
              <div
                className="max-w-md mx-auto rounded-xl border-[1.5px] border-[var(--border)] border-l-4 border-l-[var(--info)] bg-[var(--surface)] p-4 text-[var(--text)] space-y-2.5"
                style={{ boxShadow: "4px 4px 0 var(--shadow-hard)" }}
              >
                <div className="text-xs font-medium text-[var(--text-3)] truncate">
                  {siteName || displayHost}
                </div>
                <h4 className="font-bold text-sm text-[var(--info)] line-clamp-1">
                  {title || "Untitled page"}
                </h4>
                <p className="text-xs text-[var(--text-2)] line-clamp-3 leading-relaxed">
                  {description || "Add a meta description to preview embed body text."}
                </p>
                <div className="h-44 w-full rounded-lg overflow-hidden bg-[var(--surface-2)] border border-[var(--border-soft)] flex items-center justify-center">
                  {showImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt="Discord embed preview"
                      onError={() => setFailedImageUrl(image)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-xs text-[var(--text-3)] px-4 text-center">
                      <ImageOff className="w-5 h-5" aria-hidden="true" />
                      <span>Preview image unavailable</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="editorial-pane-status">
            <span>Recommended image: 1200 × 630 px</span>
            <span className="font-mono text-xs text-[var(--text-3)]">
              1.91:1 aspect ratio
            </span>
          </div>
        </div>
      }
      whyUseTitle="Open Graph & Social Card Engineering"
      whyUseIntro="Link previews determine whether readers click your shared URL on Twitter/X, LinkedIn, Facebook, Slack, or Discord. Inspect title truncation, description balance, and image framing before shipping."
      whyUseFeatures={[
        {
          title: "Standardized Open Graph & Twitter Tags",
          description:
            "Generates clean primary meta tags alongside og:title, og:description, og:image, and twitter:card summary_large_image markup.",
        },
        {
          title: "Multi-Platform Card Simulation",
          description:
            "Switch instantaneously between Twitter/X, Facebook/LinkedIn, and Discord embed layouts to spot clipped headlines or awkward descriptions.",
        },
        {
          title: "One-Click HTML Head Export",
          description:
            "Copy ready-to-paste <meta> tags straight into Next.js, Astro, static HTML templates, or CMS head injections.",
        },
      ]}
      idealWorkflowsTitle="Ideal Social & SEO Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "Launch & Product Hunt Pages",
          description:
            "Verify hero banner cropping and headline length before announcing a launch across developer communities and social feeds.",
        },
        {
          title: "Blog & Documentation Articles",
          description:
            "Tune concise 55–65 character titles and 140–160 character descriptions so link unfurls never truncate mid-thought.",
        },
        {
          title: "Community & Discord Sharing",
          description:
            "Test site_name branding and embed contrast so documentation links stand out clearly inside chat channels.",
        },
      ]}
      faqs={[
        {
          question: "What is the recommended image size for Open Graph cards?",
          answer:
            "Use 1200 × 630 pixels (a 1.91:1 aspect ratio) in JPG, PNG, or WebP format under 5 MB so cards render sharply across Twitter/X, Facebook, LinkedIn, and Discord.",
        },
        {
          question: "How long should my og:title and og:description be?",
          answer:
            "Keep titles around 50–65 characters and descriptions under 155 characters so social platforms display the core message without truncating it.",
        },
        {
          question: "Does Twitter/X fall back to Open Graph tags?",
          answer:
            "Yes, Twitter/X can fall back to og:title, og:description, and og:image when twitter:card is set, though declaring explicit twitter:* meta tags ensures predictable rendering.",
        },
      ]}
      relatedToolIds={["domain-checker", "link-shortener", "qr-code-generator"]}
    />
  );
}
