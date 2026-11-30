"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Link2,
  LogIn,
  Loader2,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  QrCode,
  Download,
  ShieldCheck,
  Scissors,
  AlertTriangle,
} from "lucide-react";
import QRCodeLib from "qrcode";
import { useAuth } from "@/components/AuthProvider";
import {
  createShortLink,
  listMyLinks,
  deleteShortLink,
  normalizeDestination,
  type ShortLinkRow,
} from "@/lib/shortLinks/client";
import { ToolShell, FieldGroup, Input, Badge } from "@/components/tool-shell";
import { LINK_FAQS } from "./faq";

const QR_OPTIONS = {
  width: 320,
  margin: 1,
  color: { dark: "#17140F", light: "#ffffff" },
};

export default function LinkShortenerPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [destination, setDestination] = useState("");
  const [alias, setAlias] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<{ code: string; destination: string } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const [links, setLinks] = useState<ShortLinkRow[]>([]);
  const [linksLoading, setLinksLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  const [origin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : "https://www.toolout.online"
  );

  const shortUrl = useCallback((code: string) => `${origin}/s/${code}`, [origin]);

  const refreshLinks = useCallback(async () => {
    setLinksLoading(true);
    try {
      setLinks(await listMyLinks());
    } catch {
      /* non-fatal: keep whatever is already shown */
    } finally {
      setLinksLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const rows = await listMyLinks();
        if (active) setLinks(rows);
      } catch {
        /* non-fatal: keep whatever is already shown */
      } finally {
        if (active) setLinksLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const copy = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    } catch {
      /* clipboard blocked — ignore */
    }
  }, []);

  const downloadQr = useCallback(
    async (code: string) => {
      try {
        const dataUrl = await QRCodeLib.toDataURL(shortUrl(code), QR_OPTIONS);
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `toolout-${code}.png`;
        a.click();
      } catch {
        /* ignore */
      }
    },
    [shortUrl]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setFormError(null);
      const normalized = normalizeDestination(destination);
      if (!normalized) {
        setFormError("Enter a valid URL (e.g. https://example.com/page).");
        return;
      }
      setCreating(true);
      try {
        const created = await createShortLink(normalized, alias);
        setResult(created);
        setAlias("");
        setDestination("");
        const dataUrl = await QRCodeLib.toDataURL(shortUrl(created.code), QR_OPTIONS);
        setQrDataUrl(dataUrl);
        refreshLinks();
      } catch (err) {
        setFormError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setCreating(false);
      }
    },
    [destination, alias, shortUrl, refreshLinks]
  );

  const handleDelete = useCallback(
    async (id: string, code: string) => {
      setLinks((prev) => prev.filter((l) => l.id !== id));
      if (result?.code === code) {
        setResult(null);
        setQrDataUrl(null);
      }
      try {
        await deleteShortLink(id);
      } catch {
        refreshLinks();
      }
    },
    [result, refreshLinks]
  );

  const signInGate = (
    <div className="editorial-framed-workspace">
      <div
        className="p-6 sm:p-8 border-b-[1.5px] border-[var(--border)]"
        style={{ backgroundColor: "var(--art-marigold)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className="w-12 h-12 rounded-xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] text-[var(--text)] flex items-center justify-center shrink-0"
            style={{ boxShadow: "3px 3px 0 var(--shadow-hard)" }}
            aria-hidden="true"
          >
            <LogIn className="w-6 h-6" />
          </div>
          <div>
            <h2
              className="text-2xl sm:text-3xl font-normal text-[var(--text)] leading-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Sign in to shorten links
            </h2>
            <p className="text-sm text-[var(--text-2)] mt-1 max-w-2xl">
              A free ToolOut account keeps every short link tied to its creator — that’s what keeps
              the service clean and safe for everyone who clicks. It only takes a moment.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-[var(--surface)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-sm text-[var(--text-2)] space-y-1">
          <p className="font-semibold text-[var(--text)]">Free account · No credit card required</p>
          <p>Links never expire and remain private to your dashboard until you delete them.</p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/login?next=/tools/link-shortener")}
          className="editorial-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shrink-0 cursor-pointer"
        >
          <LogIn className="w-4 h-4" aria-hidden="true" />
          <span>Sign in to continue</span>
        </button>
      </div>
    </div>
  );

  const createForm = (
    <form
      onSubmit={handleSubmit}
      className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 space-y-5"
      style={{ boxShadow: "6px 6px 0 var(--shadow-hard)" }}
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-soft)]">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[var(--text)]">Create a Short Link</h2>
        </div>
        <Badge variant="info" size="sm">
          toolout.online/s/
        </Badge>
      </div>

      <FieldGroup label="Long URL" htmlFor="shortener-destination" required>
        <Input
          id="shortener-destination"
          type="text"
          inputMode="url"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="https://example.com/a-very-long-link"
        />
      </FieldGroup>

      <FieldGroup
        label="Custom alias (optional)"
        htmlFor="shortener-alias"
        helperText="3–32 letters, numbers, or hyphens. Leave blank to auto-generate a short code."
      >
        <div
          className="flex items-stretch overflow-hidden rounded-xl border border-[var(--border-soft)] focus-within:border-[var(--border)] focus-within:ring-2 focus-within:ring-[var(--focus)] bg-[var(--input)]"
          style={{ boxShadow: "2px 2px 0 var(--border-soft)" }}
        >
          <span className="flex items-center whitespace-nowrap border-r border-[var(--border-soft)] bg-[var(--surface-2)] px-3.5 text-xs font-mono text-[var(--text-2)]">
            {origin.replace(/^https?:\/\//, "")}/s/
          </span>
          <input
            id="shortener-alias"
            type="text"
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            placeholder="my-brand"
            className="min-w-0 flex-1 h-11 bg-transparent px-3.5 text-sm font-medium text-[var(--text)] placeholder:text-[var(--text-3)] outline-none"
          />
        </div>
      </FieldGroup>

      {formError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-[var(--danger-soft)] border-[1.5px] border-[var(--danger)] text-[var(--danger)] flex items-start gap-2 text-sm font-medium"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={creating}
        className="editorial-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {creating ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <Scissors className="w-4 h-4" aria-hidden="true" />
        )}
        <span>{creating ? "Shortening…" : "Shorten URL"}</span>
      </button>
    </form>
  );

  const resultCard = result ? (
    <div
      className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--success-soft)] p-5 sm:p-6"
      style={{ boxShadow: "6px 6px 0 var(--shadow-hard)" }}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--success)]">
            Your short link is ready
          </p>
          <a
            href={shortUrl(result.code)}
            target="_blank"
            rel="noopener noreferrer"
            className="theme-link mt-1 block truncate text-lg sm:text-xl font-bold"
          >
            {shortUrl(result.code).replace(/^https?:\/\//, "")}
          </a>
          <p className="mt-1 truncate text-xs font-mono text-[var(--text-2)]">
            → {result.destination}
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => copy(shortUrl(result.code), "result")}
              className="editorial-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              {copied === "result" ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copied === "result" ? "Copied" : "Copy link"}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadQr(result.code)}
              className="editorial-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download QR</span>
            </button>
          </div>
        </div>
        {qrDataUrl && (
          <div className="shrink-0 rounded-xl border-[1.5px] border-[var(--border)] bg-[#ffffff] p-2 self-start sm:self-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`QR code for ${shortUrl(result.code)}`}
              width={112}
              height={112}
              className="h-28 w-28 block"
            />
          </div>
        )}
      </div>
    </div>
  ) : null;

  const myLinksCard = (
    <div className="editorial-framed-workspace">
      <div className="editorial-pane-toolbar">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--text)]">Your links</h2>
          <Badge variant="neutral" size="sm" className="font-mono">
            {links.length}
          </Badge>
        </div>
        {linksLoading && (
          <Loader2
            className="w-4 h-4 animate-spin text-[var(--text-2)] ml-auto"
            aria-label="Loading saved links"
          />
        )}
      </div>

      <div className="bg-[var(--input)] p-4 sm:p-5">
        {links.length === 0 && !linksLoading ? (
          <p className="text-sm text-[var(--text-2)]">
            No links yet. Shorten your first URL above.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-soft)]">
            {links.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 min-w-0">
                <div className="min-w-0 flex-1">
                  <a
                    href={shortUrl(l.code)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors no-underline"
                  >
                    /s/{l.code}
                  </a>
                  <p className="truncate text-xs font-mono text-[var(--text-2)] mt-0.5">
                    {l.destination}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    title="Copy link"
                    aria-label={`Copy short link /s/${l.code}`}
                    onClick={() => copy(shortUrl(l.code), l.id)}
                    className="rounded-lg p-2 text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                  >
                    {copied === l.id ? (
                      <Check className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Download QR"
                    aria-label={`Download QR code for /s/${l.code}`}
                    onClick={() => downloadQr(l.code)}
                    className="rounded-lg p-2 text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] transition-colors cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    title="Open"
                    aria-label={`Open short link /s/${l.code}`}
                    href={shortUrl(l.code)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg p-2 text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text)] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    title="Delete"
                    aria-label={`Delete short link /s/${l.code}`}
                    onClick={() => handleDelete(l.id, l.code)}
                    className="rounded-lg p-2 text-[var(--text-2)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="editorial-pane-status">
        <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
          <ShieldCheck className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
          <span>Stored on ToolOut servers · Visible only to your account</span>
        </span>
        <span className="font-mono text-xs text-[var(--text-3)]">
          /s/&lt;code&gt; instant redirect
        </span>
      </div>
    </div>
  );

  return (
    <ToolShell
      breadcrumbs={[
        { label: "Web", href: "/tools" },
        { label: "URL Shortener" },
      ]}
      eyebrow="WEB & LINKS · SERVER-BACKED SHORTENER"
      title="Shorten links with custom aliases."
      italicTitleWord="custom aliases."
      description="Turn long links into short, shareable toolout.online/s/ links. Pick a branded alias, download a QR code, and manage every link from one place."
      processingMode="server"
      trustItems={["Account-linked short URLs", "QR code per link", "Free forever"]}
      workspace={
        <div className="space-y-6">
          {loading ? (
            <div className="editorial-framed-workspace p-10 flex items-center justify-center gap-2.5 text-sm font-medium text-[var(--text-2)]">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
              <span>Loading your workspace…</span>
            </div>
          ) : !user ? (
            signInGate
          ) : (
            <div className="space-y-6">
              {createForm}
              {resultCard}
              {myLinksCard}
            </div>
          )}
        </div>
      }
      whyUseTitle="How the URL Shortener Works"
      whyUseIntro="Most ToolOut tools run entirely in your browser. The URL Shortener is different: to make a link that resolves for anyone who clicks it, your links are stored on ToolOut’s server. They are tied to your account, never listed publicly, and only you can see or delete them."
      whyUseFeatures={[
        {
          title: "Custom Aliases",
          description:
            "Pick a memorable, branded alias — toolout.online/s/your-name — or let us generate a short random code automatically.",
        },
        {
          title: "QR Code Per Link",
          description:
            "Every short link comes with a downloadable QR code, ready for posters, slides, and product labels.",
        },
        {
          title: "Accountable, Private & No Expiry",
          description:
            "Links are tied to your free ToolOut account, never shown publicly, and keep working until you choose to delete them. No click limits, no credit card.",
        },
      ]}
      idealWorkflowsTitle="4-Step Workflow for Branded Short Links"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: "1. Sign In & Paste Long URL",
          description:
            "Sign in to your free ToolOut account and paste any public http:// or https:// web address.",
        },
        {
          title: "2. Optional Custom Alias",
          description:
            "Choose a custom alias like /s/my-brand (3–32 characters) or leave it blank for an instant random code.",
        },
        {
          title: "3. Copy Link, QR & Manage",
          description:
            "Copy your short link or download its PNG QR code immediately, and delete any link from Your links at any time to disable it.",
        },
      ]}
      faqs={LINK_FAQS.map((f) => ({ question: f.q, answer: f.a }))}
      relatedToolIds={["qr-code-generator", "og-preview", "domain-checker"]}
    />
  );
}
