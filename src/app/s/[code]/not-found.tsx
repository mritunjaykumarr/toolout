import Link from "next/link";
import { Link2Off, ArrowLeft } from "lucide-react";

// Shown when /s/<code> resolves to nothing — an unknown code, a deleted link, or one that has
// been blocked. Rendered inside the app shell so the visitor still has a way back to ToolOut.
export default function ShortLinkNotFound() {
  return (
    <div className="safe-container flex flex-col items-center justify-center py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand)]/10 text-[var(--brand)]">
        <Link2Off size={26} />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-[var(--page-ink)]">
        This link isn’t available
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--page-muted)]">
        The short link you followed is unknown, was deleted by its creator, or has been disabled.
        Double-check the address, or create your own short link below.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/tools/link-shortener"
          className="primary-action inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          Create a short link
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--page-line)] px-5 py-2.5 text-sm font-semibold text-[var(--page-ink)] transition-colors hover:bg-[var(--page-card)]"
        >
          <ArrowLeft size={15} /> Back to ToolOut
        </Link>
      </div>
    </div>
  );
}
