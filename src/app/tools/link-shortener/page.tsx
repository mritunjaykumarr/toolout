"use client";

// First-party landing + workspace for the URL Shortener. Like the Quiz Maker, this is a
// server-stateful tool: short links are stored on ToolOut's server so they resolve for anyone who
// clicks them, and creation requires a free account so every link is accountable — that
// accountability, not an external scanner, is what keeps a no-signup shortener safe. This page
// runs the AdSlot; the /s/<code> redirect itself renders no ads.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Link2, LogIn, Loader2, Copy, Check, Trash2, ExternalLink, QrCode, Download,
  ShieldCheck, Scissors, Wand2,
} from "lucide-react";
import QRCodeLib from "qrcode";
import { useAuth } from "@/components/AuthProvider";
import AdSlot from "@/components/AdSlot";
import {
  createShortLink, listMyLinks, deleteShortLink, normalizeDestination, type ShortLinkRow,
} from "@/lib/shortLinks/client";
import { LINK_FAQS } from "./faq";

const QR_OPTIONS = { width: 320, margin: 1, color: { dark: "#0f172a", light: "#ffffff" } };

const STEPS = [
  "Sign in to your free ToolOut account.",
  "Paste a long URL, and optionally choose a custom alias like /s/my-brand.",
  "Get a short link instantly — copy it or download its QR code.",
  "Manage every link you’ve made, and delete any one to disable it.",
];

const FEATURES = [
  { icon: Wand2, title: "Custom aliases", body: "Pick a memorable, branded alias — toolout.online/s/your-name — or let us generate a short random code." },
  { icon: QrCode, title: "QR code per link", body: "Every short link comes with a downloadable QR code, ready for posters, slides, and product labels." },
  { icon: ShieldCheck, title: "Accountable & private", body: "Links are tied to your account, never shown publicly, and only you can see or delete them." },
  { icon: Scissors, title: "No expiry", body: "Your links keep working until you choose to delete them. No click limits, no credit card." },
];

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
    typeof window !== "undefined" ? window.location.origin : "https://www.toolout.online",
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
    [shortUrl],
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
    [destination, alias, shortUrl, refreshLinks],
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
        refreshLinks(); // restore true state if the delete failed
      }
    },
    [result, refreshLinks],
  );
  const signInGate = (
    <div className="mt-4 rounded-3xl border border-[var(--page-line)] bg-[var(--page-card)] p-8 text-center">
      <LogIn size={28} className="mx-auto text-[var(--brand)]" />
      <h2 className="mt-3 text-lg font-semibold text-[var(--page-ink)]">Sign in to shorten links</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--page-muted)]">
        A free ToolOut account keeps every short link tied to its creator — that’s what keeps the
        service clean and safe for everyone who clicks. It only takes a moment.
      </p>
      <button
        type="button"
        onClick={() => router.push("/login?next=/tools/link-shortener")}
        className="primary-action mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
      >
        <LogIn size={15} /> Sign in to continue
      </button>
    </div>
  );
  const createForm = (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[var(--page-line)] bg-[var(--page-card)] p-5 sm:p-6"
    >
      <label className="block text-sm font-medium text-[var(--page-ink)]">Long URL</label>
      <input
        type="text"
        inputMode="url"
        value={destination}
        onChange={(e) => setDestination(e.target.value)}
        placeholder="https://example.com/a-very-long-link"
        className="mt-2 w-full rounded-xl border border-[var(--page-line)] bg-[var(--page-bg)] px-3.5 py-2.5 text-sm text-[var(--page-ink)] outline-none focus:border-[var(--brand)]"
      />
      <label className="mt-4 block text-sm font-medium text-[var(--page-ink)]">
        Custom alias <span className="font-normal text-[var(--page-muted)]">(optional)</span>
      </label>
      <div className="mt-2 flex items-stretch overflow-hidden rounded-xl border border-[var(--page-line)] bg-[var(--page-bg)] focus-within:border-[var(--brand)]">
        <span className="flex items-center whitespace-nowrap border-r border-[var(--page-line)] bg-[var(--page-card)] px-3 text-xs text-[var(--page-muted)]">
          {origin.replace(/^https?:\/\//, "")}/s/
        </span>
        <input
          type="text"
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          placeholder="my-brand"
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-[var(--page-ink)] outline-none"
        />
      </div>
      {formError && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{formError}</p>}
      <button
        type="submit"
        disabled={creating}
        className="primary-action mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
      >
        {creating ? <Loader2 size={15} className="animate-spin" /> : <Scissors size={15} />}
        {creating ? "Shortening…" : "Shorten URL"}
      </button>
    </form>
  );
  const resultCard = result ? (
    <div className="rounded-3xl border border-[var(--brand)]/30 bg-[var(--brand)]/5 p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--page-muted)]">
            Your short link
          </p>
          <a
            href={shortUrl(result.code)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block truncate text-lg font-semibold text-[var(--brand)] hover:underline"
          >
            {shortUrl(result.code).replace(/^https?:\/\//, "")}
          </a>
          <p className="mt-1 truncate text-xs text-[var(--page-muted)]">→ {result.destination}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => copy(shortUrl(result.code), "result")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--page-line)] bg-[var(--page-card)] px-3.5 py-2 text-xs font-semibold text-[var(--page-ink)] hover:bg-[var(--page-bg)]"
            >
              {copied === "result" ? <Check size={14} /> : <Copy size={14} />}
              {copied === "result" ? "Copied" : "Copy link"}
            </button>
            <button
              onClick={() => downloadQr(result.code)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--page-line)] bg-[var(--page-card)] px-3.5 py-2 text-xs font-semibold text-[var(--page-ink)] hover:bg-[var(--page-bg)]"
            >
              <Download size={14} /> Download QR
            </button>
          </div>
        </div>
        {qrDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrDataUrl}
            alt={`QR code for ${shortUrl(result.code)}`}
            width={112}
            height={112}
            className="h-28 w-28 shrink-0 rounded-xl border border-[var(--page-line)] bg-white p-1.5"
          />
        )}
      </div>
    </div>
  ) : null;
  const myLinksCard = (
    <div className="rounded-3xl border border-[var(--page-line)] bg-[var(--page-card)] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--page-ink)]">Your links</h2>
        {linksLoading && <Loader2 size={15} className="animate-spin text-[var(--page-muted)]" />}
      </div>
      {links.length === 0 && !linksLoading ? (
        <p className="mt-3 text-sm text-[var(--page-muted)]">
          No links yet. Shorten your first URL above.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--page-line)]">
          {links.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <a
                  href={shortUrl(l.code)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm font-semibold text-[var(--page-ink)] hover:text-[var(--brand)]"
                >
                  /s/{l.code}
                </a>
                <p className="truncate text-xs text-[var(--page-muted)]">{l.destination}</p>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button title="Copy link" onClick={() => copy(shortUrl(l.code), l.id)} className="rounded-lg p-2 text-[var(--page-muted)] hover:bg-[var(--page-bg)] hover:text-[var(--page-ink)]">
                  {copied === l.id ? <Check size={15} /> : <Copy size={15} />}
                </button>
                <button title="Download QR" onClick={() => downloadQr(l.code)} className="rounded-lg p-2 text-[var(--page-muted)] hover:bg-[var(--page-bg)] hover:text-[var(--page-ink)]">
                  <QrCode size={15} />
                </button>
                <a title="Open" href={shortUrl(l.code)} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-[var(--page-muted)] hover:bg-[var(--page-bg)] hover:text-[var(--page-ink)]">
                  <ExternalLink size={15} />
                </a>
                <button title="Delete" onClick={() => handleDelete(l.id, l.code)} className="rounded-lg p-2 text-[var(--page-muted)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10">
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  const howItWorks = (
    <section className="mt-14">
      <h2 className="text-xl font-semibold text-[var(--page-ink)]">How it works</h2>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2">
        {STEPS.map((step, i) => (
          <li key={i} className="flex gap-3 rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/10 text-sm font-semibold text-[var(--brand)]">
              {i + 1}
            </span>
            <span className="text-sm leading-relaxed text-[var(--page-muted)]">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );

  const featuresSection = (
    <section className="mt-12">
      <h2 className="text-xl font-semibold text-[var(--page-ink)]">Features</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                <Icon size={18} />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[var(--page-ink)]">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--page-muted)]">{f.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
  const privacyNote = (
    <section className="mt-12 rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--page-ink)]">
        <ShieldCheck size={16} className="text-[var(--brand)]" /> A note on privacy
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--page-muted)]">
        Most ToolOut tools run entirely in your browser. The URL Shortener is different: to make a
        link that resolves for anyone who clicks it, your links are stored on ToolOut’s server. They
        are tied to your account, never listed publicly, and only you can see or delete them.
      </p>
    </section>
  );

  const faqSection = (
    <section className="mt-12">
      <h2 className="text-xl font-semibold text-[var(--page-ink)]">Frequently asked questions</h2>
      <div className="mt-4 space-y-2.5">
        {LINK_FAQS.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4 [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--page-ink)]">
              {f.q}
              <span className="shrink-0 text-[var(--page-muted)] transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--page-muted)]">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
  return (
    <div className="safe-container py-10">
      <nav className="mb-6 text-sm text-[var(--page-muted)]">
        <Link href="/" className="hover:text-[var(--page-ink)]">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/#tool-directory" className="hover:text-[var(--page-ink)]">Tools</Link>
        <span className="mx-1.5">/</span>
        <span className="text-[var(--page-ink)]">URL Shortener</span>
      </nav>

      <header className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--page-line)] bg-[var(--page-card)] px-3 py-1 text-xs font-medium text-[var(--page-muted)]">
          <Link2 size={13} /> Web
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--page-ink)] sm:text-4xl">
          URL Shortener
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--page-muted)]">
          Turn long links into short, shareable toolout.online/s/ links. Add a custom alias, grab a
          QR code, and manage every link from one place.
        </p>
      </header>

      <AdSlot format="horizontal" />

      {loading ? (
        <div className="flex items-center gap-2 py-16 text-sm text-[var(--page-muted)]">
          <Loader2 size={16} className="animate-spin" /> Loading…
        </div>
      ) : !user ? (
        signInGate
      ) : (
        <div className="mt-4 space-y-6">
          {createForm}
          {resultCard}
          {myLinksCard}
        </div>
      )}

      {howItWorks}
      {featuresSection}
      {privacyNote}
      {faqSection}
    </div>
  );
}
