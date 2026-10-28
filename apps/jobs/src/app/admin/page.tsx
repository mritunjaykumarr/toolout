import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAuth } from "@/lib/auth/server";
import { createServerClient } from "@/lib/supabase/server";
import AdminModerationClient from "./AdminModerationClient";

export const metadata = {
  title: "Trust & Moderation Desk | ToolOut Jobs Admin",
  description: "Moderation console for jobs, employers, reports, and audit trails",
};

export default async function AdminPage() {
  const auth = await requireAuth({ allowedRoles: ["admin"], currentPath: "/admin" });
  const supabase = await createServerClient();

  if (!supabase) {
    return (
      <div className="p-8 text-center text-slate-500">
        Database connection not available.
      </div>
    );
  }

  // Fetch jobs requiring review (draft or paused or recently updated)
  const { data: pendingJobs } = await supabase
    .from("jobs")
    .select(`
      id, title, slug, location, work_arrangement, employment_type,
      category, subcategory, status, created_at, source_provider, source_name,
      company:companies(name, slug, verification_status)
    `)
    .order("created_at", { ascending: false })
    .limit(30);

  // Fetch pending employer verifications
  const { data: pendingEmployers } = await supabase
    .from("employer_profiles")
    .select("user_id, company_name, company_website, full_name, job_title, company_size, industry, verification_status, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  // Securely resolve real email addresses for employers from Auth via admin client on the server
  let enrichedEmployers = pendingEmployers || [];
  if (enrichedEmployers.length > 0) {
    try {
      const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
      const adminClient = createSupabaseAdminClient();
      const userIds = enrichedEmployers.map((e) => e.user_id);
      
      const emailMap: Record<string, string> = {};
      await Promise.all(
        userIds.map(async (uid) => {
          const { data: uData } = await adminClient.auth.admin.getUserById(uid);
          if (uData?.user?.email) {
            emailMap[uid] = uData.user.email;
          }
        })
      );

      enrichedEmployers = enrichedEmployers.map((e) => ({
        ...e,
        work_email: emailMap[e.user_id] || "No registered email",
      }));
    } catch {
      // Swallowed safely
    }
  }

  // Fetch candidate job reports
  const { data: reports } = await supabase
    .from("job_reports")
    .select(`
      id, job_id, reason, details, status, action_taken, created_at,
      job:jobs(title, slug)
    `)
    .order("created_at", { ascending: false })
    .limit(20);

  // Fetch audit logs
  const { data: auditLogs } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, target_type, target_id, details, created_at")
    .order("created_at", { ascending: false })
    .limit(25);

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-2">
              🛡️ Admin Trust & Moderation
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Platform Governance Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Admin: <span className="font-medium text-slate-800">{auth.user.email}</span> • Safeguarding candidate trust and verifying legitimate employment opportunities.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/jobs"
              className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-xl text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition"
            >
              Public Jobs Portal
            </Link>
          </div>
        </div>

        {/* Client Interactive Moderation Area */}
        <AdminModerationClient 
          initialJobs={(pendingJobs || []) as any}
          initialEmployers={enrichedEmployers as any}
          initialReports={(reports || []) as any}
          initialAuditLogs={(auditLogs || []) as any}
        />
      </div>
    </div>
  );
}
