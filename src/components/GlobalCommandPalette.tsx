"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Search, Users, Wrench, X, Clock, ArrowRight, Package } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { useOrg } from "./OrgProvider";
import { formatMoney } from "@/lib/invoices/totals";

interface PaletteItem {
  id: string;
  kind: "invoice" | "client" | "item" | "tool";
  title: string;
  subtitle: string;
  href: string;
}

const RECENT_SEARCHES_KEY = "toolout-palette-recents";

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "ig"));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={idx} className="bg-accent-soft text-accent font-semibold rounded px-0.5">
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

export default function GlobalCommandPalette() {
  const router = useRouter();
  const { activeOrg } = useOrg();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [remoteResults, setRemoteResults] = useState<PaletteItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [recents, setRecents] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (raw) setRecents(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("toolout-open-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("toolout-open-palette", onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
      setActiveIndex(0);
    }
  }, [open]);

  // Debounced org search across invoices, clients, and line items
  useEffect(() => {
    if (!open || !activeOrg) {
      setRemoteResults([]);
      return;
    }
    const q = query.trim();
    if (!q) {
      setRemoteResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
        const supabase = getSupabaseBrowserClient();

        const [invRes, clientRes, itemRes] = await Promise.all([
          supabase.rpc("search_invoices", {
            p_org_id: activeOrg.id,
            p_query: q,
            p_limit: 6,
          }),
          supabase
            .from("clients")
            .select("id, name, email")
            .eq("org_id", activeOrg.id)
            .ilike("name", `%${q}%`)
            .limit(4),
          supabase
            .from("invoice_items")
            .select("id, invoice_id, description, line_total")
            .eq("org_id", activeOrg.id)
            .ilike("description", `%${q}%`)
            .limit(4),
        ]);

        if (cancelled) return;
        const list: PaletteItem[] = [];

        const invItems = (invRes.data as any)?.items || [];
        for (const inv of invItems) {
          list.push({
            id: `inv-${inv.id}`,
            kind: "invoice",
            title: `${inv.invoice_number} · ${inv.client_name_cache || "No client"}`,
            subtitle: `${String(inv.status).toUpperCase()} · ${formatMoney(inv.total, inv.currency)}`,
            href: `/invoices/${inv.id}`,
          });
        }

        for (const cl of clientRes.data || []) {
          list.push({
            id: `cl-${cl.id}`,
            kind: "client",
            title: cl.name,
            subtitle: cl.email || "Client workspace",
            href: `/clients/${cl.id}`,
          });
        }

        for (const it of itemRes.data || []) {
          list.push({
            id: `it-${it.id}`,
            kind: "item",
            title: it.description,
            subtitle: `Line item · ${formatMoney(it.line_total, activeOrg.default_currency)}`,
            href: `/invoices/${it.invoice_id}`,
          });
        }

        setRemoteResults(list);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, activeOrg]);

  const toolMatches = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? TOOLS.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.desc.toLowerCase().includes(q) ||
            t.tags.some((tag) => tag.toLowerCase().includes(q))
        )
      : TOOLS.slice(0, 5);

    return filtered.slice(0, 6).map((t) => ({
      id: `tool-${t.id}`,
      kind: "tool",
      title: t.title,
      subtitle: t.categoryLabel,
      href: t.path,
    }));
  }, [query]);

  const allItems = useMemo(
    () => [...remoteResults, ...toolMatches],
    [remoteResults, toolMatches]
  );

  const selectItem = (item: PaletteItem) => {
    if (query.trim()) {
      const next = [query.trim(), ...recents.filter((r) => r !== query.trim())].slice(0, 5);
      setRecents(next);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {}
    }
    setOpen(false);
    router.push(item.href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(allItems.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && allItems[activeIndex]) {
      e.preventDefault();
      selectItem(allItems[activeIndex]);
    }
  };

  if (!open) return null;

  const iconFor = (kind: PaletteItem["kind"]) => {
    switch (kind) {
      case "invoice":
        return <FileText size={15} className="text-accent shrink-0" />;
      case "client":
        return <Users size={15} className="text-success shrink-0" />;
      case "item":
        return <Package size={15} className="text-warning shrink-0" />;
      default:
        return <Wrench size={15} className="text-text-3 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[2px] flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Global command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-xl rounded-2xl border-2 border-border bg-surface shadow-[var(--shadow-hard-lg)] overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border-soft">
          <Search size={17} className="text-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              activeOrg
                ? `Search ${activeOrg.name} invoices, clients, items, or tools...`
                : "Search tools (sign in to search org invoices)..."
            }
            className="flex-1 bg-transparent text-sm text-text placeholder:text-text-3 outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="p-1 rounded-lg text-text-3 hover:text-text"
          >
            <X size={16} />
          </button>
        </div>

        {!query.trim() && recents.length > 0 && (
          <div className="px-4 py-2.5 border-b border-border-soft flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-3">
              <Clock size={12} /> Recent:
            </span>
            {recents.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setQuery(r)}
                className="text-xs px-2 py-0.5 rounded-md bg-surface-2 border border-border-soft text-text-2 hover:text-text"
              >
                {r}
              </button>
            ))}
          </div>
        )}

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {loading && (
            <p className="px-3 py-2 text-xs text-text-3">Searching organization...</p>
          )}
          {!loading && allItems.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-text-3">
              No matching invoices, clients, items, or tools found.
            </p>
          )}
          {allItems.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectItem(item)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  isActive ? "bg-accent-soft border border-border-soft" : "hover:bg-surface-2"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {iconFor(item.kind)}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text truncate">
                      <HighlightMatch text={item.title} query={query} />
                    </p>
                    <p className="text-xs text-text-3 truncate">
                      <HighlightMatch text={item.subtitle} query={query} />
                    </p>
                  </div>
                </div>
                <ArrowRight size={14} className="text-text-3 shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="px-4 py-2 border-t border-border-soft bg-surface-2 flex items-center justify-between text-[11px] text-text-3">
          <span>↑↓ navigate · ↵ open · Esc close</span>
          {activeOrg && <span>Org: {activeOrg.name}</span>}
        </div>
      </div>
    </div>
  );
}
