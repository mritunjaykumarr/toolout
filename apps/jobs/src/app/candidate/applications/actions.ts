"use server";

import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function withdrawApplicationAction(applicationId: string): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Authentication required." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable." };

  // Fetch application and verify ownership
  const { data: appData, error: fetchErr } = await supabase
    .from("job_applications")
    .select("id, user_id, status, job:jobs(id, title, employer_user_id)")
    .eq("id", applicationId)
    .single();

  if (fetchErr || !appData) {
    return { success: false, error: "Application not found." };
  }

  if (appData.user_id !== user.id) {
    return { success: false, error: "Unauthorized: You can only withdraw your own applications." };
  }

  if (appData.status === "hired" || appData.status === "rejected") {
    return { success: false, error: `Cannot withdraw an application that is already marked as ${appData.status}.` };
  }

  const { error: updateErr } = await supabase
    .from("job_applications")
    .update({
      status: "withdrawn",
      updated_at: new Date().toISOString()
    })
    .eq("id", applicationId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  // Record audit log
  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "withdraw_application",
    target_type: "job_application",
    target_id: applicationId,
    details: { previous_status: appData.status },
  });

  // Notify employer if applicable
  const job = appData.job as any;
  if (job?.employer_user_id) {
    await supabase.from("in_app_notifications").insert({
      user_id: job.employer_user_id,
      title: "Applicant Withdrawn",
      message: `A candidate has withdrawn their application for "${job.title}".`,
      link_url: `/employer/jobs/${job.id}/applicants`,
      type: "application_status",
    });
  }

  revalidatePath("/candidate/applications");
  return { success: true };
}

export async function reportJobAction(
  jobId: string,
  reason: string,
  details?: string
): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable." };

  if (!reason || reason.trim().length < 3) {
    return { success: false, error: "Please select or provide a valid reason for reporting." };
  }

  const { error: insertErr } = await supabase.from("job_reports").insert({
    job_id: jobId,
    reporter_user_id: user ? user.id : null,
    reason,
    details: details || null,
    status: "pending",
  });

  if (insertErr) {
    return { success: false, error: insertErr.message };
  }

  // Record audit log
  await supabase.from("audit_logs").insert({
    actor_id: user ? user.id : null,
    action: "create_job_report",
    target_type: "job",
    target_id: jobId,
    details: { reason, details },
  });

  return { success: true };
}

