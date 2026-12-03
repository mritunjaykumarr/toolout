"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useOrg } from "@/components/OrgProvider";

export default function AcceptInvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { refreshOrgs, setActiveOrgId } = useOrg();
  const [status, setStatus] = useState<"idle" | "accepting" | "success" | "error">("idle");
  const [message, setMessage] = useState<string>("");

  const token = params?.token || "";

  useEffect(() => {
    if (authLoading || !user || !token || status !== "idle") return;

    let cancelled = false;
    setStatus("accepting");
    (async () => {
      try {
        const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
        const supabase = getSupabaseBrowserClient();
        const { data: orgId, error } = await supabase.rpc("accept_invitation", {
          p_token: token,
        });
        if (error) throw error;
        if (cancelled) return;
        if (orgId) setActiveOrgId(orgId as string);
        await refreshOrgs();
        setStatus("success");
        setMessage("Invitation accepted! Redirecting to your organization invoices...");
        setTimeout(() => router.push("/invoices"), 1200);
      } catch (e: any) {
        if (!cancelled) {
          setStatus("error");
          setMessage(e?.message || "Could not accept this invitation.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, token, status, refreshOrgs, setActiveOrgId, router]);

  return (
    <section className="safe-container py-16 max-w-lg mx-auto">
      <div className="rounded-2xl border-2 border-border bg-surface p-6 sm:p-8 shadow-[var(--shadow-hard-card)] space-y-4 text-center">
        <h1 className="text-3xl font-normal text-text" style={{ fontFamily: "var(--font-serif)" }}>
          Organization Invitation
        </h1>

        {!authLoading && !user && (
          <>
            <p className="text-sm text-text-2">
              Sign in with the invited email address to join this organization.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(`/invite/${token}`)}`}
              className="inline-flex rounded-xl bg-accent text-accent-text-on px-5 py-2.5 text-sm font-semibold border border-border shadow-[var(--shadow-hard-sm)]"
            >
              Sign in to Accept
            </Link>
          </>
        )}

        {(authLoading || status === "accepting") && (
          <p className="text-sm text-text-2">Accepting invitation...</p>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center gap-2 text-success text-sm font-medium">
            <CheckCircle2 size={28} />
            <p>{message}</p>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-3 text-danger text-sm">
            <AlertCircle size={28} />
            <p>{message}</p>
            <Link href="/invoices" className="text-xs underline text-text-2">
              Go to Invoices
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
