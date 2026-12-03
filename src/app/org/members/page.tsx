"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Check, Copy, Mail, Shield, Trash2, UserPlus, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useOrg, type OrgRole } from "@/components/OrgProvider";

interface MemberRow {
  id: string;
  user_id: string;
  role: OrgRole;
  status: string;
  created_at: string;
}

interface InviteRow {
  id: string;
  email: string;
  role: OrgRole;
  token: string;
  expires_at: string;
  accepted_at: string | null;
}

export default function OrgMembersPage() {
  const { user } = useAuth();
  const { activeOrg, activeRole, isAdmin, isOwner, refreshOrgs } = useOrg();
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [invites, setInvites] = useState<InviteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<OrgRole>("member");
  const [orgName, setOrgName] = useState("");
  const [prefix, setPrefix] = useState("INV");
  const [fyStart, setFyStart] = useState(4);
  const [currency, setCurrency] = useState("INR");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!activeOrg) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setOrgName(activeOrg.name);
    setPrefix(activeOrg.invoice_prefix);
    setFyStart(activeOrg.financial_year_start_month);
    setCurrency(activeOrg.default_currency);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const [mRes, iRes] = await Promise.all([
        supabase.from("organization_members").select("*").eq("org_id", activeOrg.id).order("created_at"),
        isAdmin
          ? supabase
              .from("invitations")
              .select("*")
              .eq("org_id", activeOrg.id)
              .is("accepted_at", null)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [] }),
      ]);
      setMembers((mRes.data as MemberRow[]) || []);
      setInvites((iRes.data as InviteRow[]) || []);
    } finally {
      setLoading(false);
    }
  }, [activeOrg, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !isAdmin) return;
    setErr(null);
    setNotice(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("organizations")
      .update({
        name: orgName.trim(),
        invoice_prefix: prefix.trim().toUpperCase(),
        financial_year_start_month: fyStart,
        default_currency: currency,
        updated_by: user?.id,
      })
      .eq("id", activeOrg.id);
    if (error) setErr(error.message);
    else {
      setNotice("Organization settings updated.");
      await refreshOrgs();
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg || !isAdmin || !inviteEmail.trim()) return;
    setErr(null);
    setNotice(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("invitations").insert({
      org_id: activeOrg.id,
      email: inviteEmail.trim(),
      role: inviteRole,
      invited_by: user?.id,
    });
    if (error) setErr(error.message);
    else {
      setInviteEmail("");
      setNotice("Invitation created. Copy and share the invite link below.");
      await load();
    }
  };

  const handleRoleChange = async (memberId: string, nextRole: OrgRole) => {
    if (!activeOrg || !isAdmin) return;
    setErr(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase
      .from("organization_members")
      .update({ role: nextRole })
      .eq("id", memberId);
    if (error) setErr(error.message);
    else await load();
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!activeOrg || !isAdmin) return;
    setErr(null);
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("organization_members").delete().eq("id", memberId);
    if (error) setErr(error.message);
    else await load();
  };

  const copyInviteLink = async (inv: InviteRow) => {
    const url = `${window.location.origin}/invite/${inv.token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (!user) {
    return (
      <section className="safe-container py-12 max-w-3xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
          Organization Team &amp; Settings
        </h1>
        <p className="text-sm text-text-2">Sign in to manage organizations, roles, and invitations.</p>
        <Link href="/login" className="inline-flex rounded-xl bg-accent text-accent-text-on px-5 py-2.5 text-sm font-semibold border border-border">
          Sign in
        </Link>
      </section>
    );
  }

  return (
    <section className="safe-container py-10 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link href="/invoices" className="inline-flex items-center gap-1 text-xs text-text-3 hover:text-text">
            <ArrowLeft size={13} /> Back to Invoices
          </Link>
          <h1 className="text-3xl sm:text-4xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
            {activeOrg ? `${activeOrg.name} · Team & Settings` : "Create an Organization"}
          </h1>
          <p className="text-xs text-text-3">
            Your role: <strong className="uppercase text-text">{activeRole || "None"}</strong>
          </p>
        </div>
      </div>

      {err && <div className="rounded-xl border border-danger bg-danger-soft px-4 py-3 text-xs text-danger">{err}</div>}
      {notice && <div className="rounded-xl border border-success bg-success-soft px-4 py-3 text-xs text-success">{notice}</div>}

      {activeOrg && isAdmin && (
        <form onSubmit={handleSaveSettings} className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6 shadow-[var(--shadow-hard-card)] space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <Building2 size={14} /> Organization Settings
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <label className="sm:col-span-2 text-xs text-text-2 space-y-1">
              <span>Organization Name</span>
              <input value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-3 py-2 text-sm text-text" required />
            </label>
            <label className="text-xs text-text-2 space-y-1">
              <span>Invoice Prefix</span>
              <input value={prefix} maxLength={8} onChange={(e) => setPrefix(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-3 py-2 text-sm text-text uppercase" required />
            </label>
            <label className="text-xs text-text-2 space-y-1">
              <span>Currency</span>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-lg border border-border-soft bg-input px-3 py-2 text-sm text-text">
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="text-xs text-text-2 flex items-center gap-2">
              <span>Financial Year Start Month:</span>
              <select value={fyStart} onChange={(e) => setFyStart(Number(e.target.value))} className="rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text">
                <option value={4}>April (India FY)</option>
                <option value={1}>January (Calendar)</option>
                <option value={7}>July</option>
              </select>
            </label>
            <button type="submit" className="rounded-xl bg-accent text-accent-text-on px-4 py-2 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)]">
              Save Settings
            </button>
          </div>
        </form>
      )}

      {activeOrg && isAdmin && (
        <form onSubmit={handleInvite} className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6 shadow-[var(--shadow-hard-card)] space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <UserPlus size={14} /> Invite Teammate by Email
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="flex-1 rounded-xl border border-border-soft bg-input px-3.5 py-2 text-sm text-text"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as OrgRole)}
              className="rounded-xl border border-border-soft bg-input px-3 py-2 text-sm text-text"
            >
              <option value="viewer">Viewer (read only)</option>
              <option value="member">Member (drafts)</option>
              <option value="admin">Admin (full access)</option>
              {isOwner && <option value="owner">Owner</option>}
            </select>
            <button type="submit" className="rounded-xl bg-accent text-accent-text-on px-4 py-2 text-xs font-semibold border border-border shadow-[var(--shadow-hard-sm)] shrink-0">
              Create Invite Link
            </button>
          </div>

          {invites.length > 0 && (
            <div className="pt-3 border-t border-border-soft space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-3">Pending Invitations</p>
              {invites.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-text-3" />
                    <span className="font-medium text-text">{inv.email}</span>
                    <span className="px-2 py-0.5 rounded bg-accent-soft text-accent uppercase text-[10px] font-semibold">{inv.role}</span>
                  </div>
                  <button type="button" onClick={() => copyInviteLink(inv)} className="inline-flex items-center gap-1 text-accent font-semibold hover:underline">
                    {copiedId === inv.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === inv.id ? "Copied" : "Copy invite link"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>
      )}

      {activeOrg && (
        <div className="rounded-2xl border-2 border-border bg-surface p-5 sm:p-6 shadow-[var(--shadow-hard-card)] space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-3">
            <Shield size={14} /> Active Members ({loading ? "..." : members.length})
          </div>
          <div className="divide-y divide-border-soft">
            {members.map((m) => (
              <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-mono text-text">
                    {m.user_id === user.id ? `${m.user_id.slice(0, 8)}... (You)` : m.user_id}
                  </p>
                  <p className="text-text-3">Status: {m.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    disabled={!isAdmin || (m.role === "owner" && !isOwner)}
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.id, e.target.value as OrgRole)}
                    className="rounded-lg border border-border-soft bg-input px-2.5 py-1.5 text-xs text-text disabled:opacity-60"
                  >
                    <option value="viewer">viewer</option>
                    <option value="member">member</option>
                    <option value="admin">admin</option>
                    {(isOwner || m.role === "owner") && <option value="owner">owner</option>}
                  </select>
                  {isAdmin && !(m.role === "owner" && !isOwner) && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(m.id)}
                      aria-label="Remove member"
                      className="p-1.5 rounded-lg text-text-3 hover:text-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
