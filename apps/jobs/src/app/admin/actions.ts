"use server";

import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/server";

export async function approveJobAction(jobId: string) {
  const auth = await requireAuth({ allowedRoles: ["admin"], currentPath: "/admin" });
  const supabase = await createServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { data: job, error: fetchErr } = await supabase
    .from("jobs")
    .select("id, title, employer_user_id, status")
    .eq("id", jobId)
    .single();

  if (fetchErr || !job) {
    return { success: false, error: "Job not found" };
  }

  const { error: updateErr } = await supabase
    .from("jobs")
    .update({ status: "active", updated_at: new Date().toISOString() })
    .eq("id", jobId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  // Audit log
  await supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    action: "approve_job",
    target_type: "job",
    target_id: jobId,
    details: { previous_status: job.status, new_status: "active", title: job.title },
  });

  // Notify employer if it was posted by one
  if (job.employer_user_id) {
    await supabase.from("in_app_notifications").insert({
      user_id: job.employer_user_id,
      title: "Vacancy Approved",
      message: `Your job posting "${job.title}" has been reviewed and approved by moderators.`,
      link_url: `/jobs`,
      type: "moderation",
    });
  }

  revalidatePath("/admin");
  revalidatePath("/jobs");
  return { success: true };
}

export async function rejectJobAction(jobId: string, reason: string) {
  const auth = await requireAuth({ allowedRoles: ["admin"], currentPath: "/admin" });
  const supabase = await createServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { data: job, error: fetchErr } = await supabase
    .from("jobs")
    .select("id, title, employer_user_id, status")
    .eq("id", jobId)
    .single();

  if (fetchErr || !job) {
    return { success: false, error: "Job not found" };
  }

  const { error: updateErr } = await supabase
    .from("jobs")
    .update({ status: "closed", updated_at: new Date().toISOString() })
    .eq("id", jobId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  // Audit log
  await supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    action: "reject_job",
    target_type: "job",
    target_id: jobId,
    details: { reason, previous_status: job.status, title: job.title },
  });

  if (job.employer_user_id) {
    await supabase.from("in_app_notifications").insert({
      user_id: job.employer_user_id,
      title: "Job Listing Action Required",
      message: `Your job posting "${job.title}" could not be approved. Reason: ${reason}`,
      link_url: `/employer`,
      type: "moderation",
    });
  }

  revalidatePath("/admin");
  revalidatePath("/jobs");
  return { success: true };
}

export async function setEmployerVerificationAction(
  employerUserId: string,
  status: "verified" | "rejected" | "suspended"
) {
  const auth = await requireAuth({ allowedRoles: ["admin"], currentPath: "/admin" });
  const supabase = await createServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const dbStatus = status === "suspended" ? "rejected" : status;

  // Use the secure admin RPC via service role to update both employer_profiles and atomically manage user_roles
  const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
  const adminClient = createSupabaseAdminClient();

  const { data: rpcRes, error: rpcErr } = await adminClient.rpc(
    "admin_set_employer_verification_status",
    {
      p_target_user_id: employerUserId,
      p_new_status: dbStatus,
    }
  );

  if (rpcErr || (rpcRes && rpcRes.success === false)) {
    return { success: false, error: rpcErr?.message || rpcRes?.error || "Failed to update verification status" };
  }

  // Record in audit log
  await supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    action: `set_employer_status_${status}`,
    target_type: "employer",
    target_id: employerUserId,
    details: { status, rpcResult: rpcRes },
  });

  // Notify employer
  await supabase.from("in_app_notifications").insert({
    user_id: employerUserId,
    title: `Employer Status Update: ${status.toUpperCase()}`,
    message: status === "verified"
      ? "Congratulations! Your employer account has been officially verified."
      : `Your employer account status has been updated to: ${status}. Contact support for details.`,
    link_url: `/employer`,
    type: "moderation",
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function resolveJobReportAction(
  reportId: string, 
  status: "investigating" | "resolved" | "dismissed", 
  actionTaken?: string
) {
  const auth = await requireAuth({ allowedRoles: ["admin"], currentPath: "/admin" });
  const supabase = await createServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { error: updateErr } = await supabase
    .from("job_reports")
    .update({
      status,
      action_taken: actionTaken || null,
      resolved_by: auth.user.id,
      updated_at: new Date().toISOString()
    })
    .eq("id", reportId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  // Audit log
  await supabase.from("audit_logs").insert({
    actor_id: auth.user.id,
    action: "resolve_job_report",
    target_type: "job_report",
    target_id: reportId,
    details: { status, actionTaken },
  });

  revalidatePath("/admin");
  return { success: true };
}
