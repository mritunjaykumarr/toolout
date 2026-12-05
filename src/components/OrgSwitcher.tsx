"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Building2, Check, ChevronDown, FileText, Plus, Users } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useOrg } from "./OrgProvider";

export default function OrgSwitcher() {
  const { user } = useAuth();
  const { orgs, activeOrg, activeRole, setActiveOrgId, createOrganization } = useOrg();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPrefix, setNewPrefix] = useState("INV");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setCreating(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  if (!user) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || busy) return;
    setBusy(true);
    setErr(null);
    try {
      await createOrganization({ name: newName.trim(), invoice_prefix: newPrefix.trim() || "INV" });
      setNewName("");
      setCreating(false);
      setOpen(false);
    } catch (e: any) {
      setErr(e?.message || "Failed to create organization");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 sm:gap-1.5 rounded-xl border border-border-soft bg-surface px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-text hover:border-border transition-colors max-w-[104px] sm:max-w-[165px]"
        aria-expanded={open}
        aria-label="Switch organization"
      >
        <Building2 size={14} className="text-accent shrink-0" />
        <span className="truncate">{activeOrg ? activeOrg.name : "Create Org"}</span>
        <ChevronDown size={13} className="text-text-3 shrink-0" />
      </button>

      {open && (
        <div className="fixed left-3 right-3 top-[68px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-72 rounded-2xl border-2 border-border bg-surface p-3 shadow-[var(--shadow-hard-card)] z-50 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-3">
              Organizations {activeRole ? `· ${activeRole}` : ""}
            </span>
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
            >
              <Plus size={12} /> New
            </button>
          </div>

          {creating ? (
            <form onSubmit={handleCreate} className="space-y-2 p-2 rounded-xl bg-surface-2 border border-border-soft">
              <input
                type="text"
                placeholder="Organization name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="w-full rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Prefix (INV)"
                  maxLength={8}
                  value={newPrefix}
                  onChange={(e) => setNewPrefix(e.target.value.toUpperCase())}
                  className="w-24 rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text uppercase"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 rounded-lg bg-accent text-accent-text-on px-3 py-1.5 text-xs font-semibold border border-border"
                >
                  {busy ? "Creating..." : "Create"}
                </button>
              </div>
              {err && <p className="text-[11px] text-danger">{err}</p>}
            </form>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {orgs.length === 0 ? (
                <p className="text-xs text-text-3 px-2 py-2">
                  No organization yet. Click <strong>+ New</strong> to start billing as a team.
                </p>
              ) : (
                orgs.map((m) => {
                  const isSelected = activeOrg?.id === m.org_id;
                  return (
                    <button
                      key={m.org_id}
                      type="button"
                      onClick={() => {
                        setActiveOrgId(m.org_id);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-accent-soft text-text font-semibold border border-border-soft"
                          : "text-text-2 hover:bg-surface-2"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate">{m.organization.name}</p>
                        <p className="text-[10px] text-text-3 uppercase">{m.role}</p>
                      </div>
                      {isSelected && <Check size={14} className="text-accent shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          )}

          <div className="pt-2 border-t border-border-soft grid grid-cols-2 gap-2">
            <Link
              href="/invoices"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-soft bg-surface-2 hover:border-border px-2.5 py-2 text-xs font-semibold text-text"
            >
              <FileText size={13} /> Invoices
            </Link>
            <Link
              href="/org/members"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-soft bg-surface-2 hover:border-border px-2.5 py-2 text-xs font-semibold text-text"
            >
              <Users size={13} /> Team
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
