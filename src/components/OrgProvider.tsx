"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthProvider";

export type OrgRole = "viewer" | "member" | "admin" | "owner";

export interface OrganizationRecord {
  id: string;
  name: string;
  logo_path: string | null;
  financial_year_start_month: number;
  default_currency: string;
  invoice_prefix: string;
  invoice_number_format: string;
}

export interface OrgMembership {
  org_id: string;
  role: OrgRole;
  status: string;
  organization: OrganizationRecord;
}

type OrgContextValue = {
  orgs: OrgMembership[];
  activeOrg: OrganizationRecord | null;
  activeRole: OrgRole | null;
  loading: boolean;
  setActiveOrgId: (orgId: string) => void;
  refreshOrgs: () => Promise<void>;
  createOrganization: (input: {
    name: string;
    default_currency?: string;
    financial_year_start_month?: number;
    invoice_prefix?: string;
  }) => Promise<OrganizationRecord>;
  canEditDrafts: boolean;
  isAdmin: boolean;
  isOwner: boolean;
};

const ACTIVE_ORG_STORAGE_KEY = "toolout-active-org-id";
const OrgContext = createContext<OrgContextValue | null>(null);

const ROLE_RANK: Record<OrgRole, number> = {
  viewer: 1,
  member: 2,
  admin: 3,
  owner: 4,
};

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [orgs, setOrgs] = useState<OrgMembership[]>([]);
  const [activeOrgId, setActiveOrgIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshOrgs = useCallback(async () => {
    if (!user) {
      setOrgs([]);
      setActiveOrgIdState(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("organization_members")
        .select(
          "org_id, role, status, organization:organizations(id, name, logo_path, financial_year_start_month, default_currency, invoice_prefix, invoice_number_format)"
        )
        .eq("user_id", user.id)
        .eq("status", "active");

      if (error || !data) {
        setOrgs([]);
        return;
      }

      const normalized: OrgMembership[] = (data as any[])
        .filter((row) => row.organization)
        .map((row) => ({
          org_id: row.org_id,
          role: row.role as OrgRole,
          status: row.status,
          organization: Array.isArray(row.organization)
            ? row.organization[0]
            : row.organization,
        }));

      setOrgs(normalized);

      const savedId =
        typeof window !== "undefined" ? localStorage.getItem(ACTIVE_ORG_STORAGE_KEY) : null;
      const validSaved = normalized.find((m) => m.org_id === savedId);
      if (validSaved) {
        setActiveOrgIdState(validSaved.org_id);
      } else if (normalized.length > 0) {
        setActiveOrgIdState(normalized[0].org_id);
        if (typeof window !== "undefined") {
          localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, normalized[0].org_id);
        }
      } else {
        setActiveOrgIdState(null);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshOrgs();
  }, [refreshOrgs]);

  const setActiveOrgId = useCallback((orgId: string) => {
    setActiveOrgIdState(orgId);
    if (typeof window !== "undefined") {
      localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, orgId);
    }
  }, []);

  const createOrganization = useCallback(
    async (input: {
      name: string;
      default_currency?: string;
      financial_year_start_month?: number;
      invoice_prefix?: string;
    }) => {
      const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.rpc("create_organization", {
        p_name: input.name,
        p_default_currency: input.default_currency || "INR",
        p_financial_year_start_month: input.financial_year_start_month || 4,
        p_invoice_prefix: input.invoice_prefix || "INV",
        p_invoice_number_format: "{PREFIX}/{FY}/{SEQ}",
      });
      if (error) throw error;
      const org = data as OrganizationRecord;
      if (typeof window !== "undefined") {
        localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, org.id);
      }
      await refreshOrgs();
      return org;
    },
    [refreshOrgs]
  );

  const activeMembership = useMemo(
    () => orgs.find((m) => m.org_id === activeOrgId) ?? orgs[0] ?? null,
    [orgs, activeOrgId]
  );

  const activeOrg = activeMembership?.organization ?? null;
  const activeRole = activeMembership?.role ?? null;
  const rank = activeRole ? ROLE_RANK[activeRole] : 0;

  const value = useMemo<OrgContextValue>(
    () => ({
      orgs,
      activeOrg,
      activeRole,
      loading,
      setActiveOrgId,
      refreshOrgs,
      createOrganization,
      canEditDrafts: rank >= ROLE_RANK.member,
      isAdmin: rank >= ROLE_RANK.admin,
      isOwner: rank >= ROLE_RANK.owner,
    }),
    [orgs, activeOrg, activeRole, loading, setActiveOrgId, refreshOrgs, createOrganization, rank]
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used inside <OrgProvider>");
  return ctx;
}
