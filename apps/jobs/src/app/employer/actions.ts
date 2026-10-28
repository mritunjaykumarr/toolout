"use server";

import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/jobs/types";
import type { WorkArrangement, EmploymentType, ExperienceLevel } from "@/types/job";

export interface CreateVacancyInput {
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  location: string;
  state?: string;
  category: string;
  subcategory?: string;
  workArrangement: WorkArrangement;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  qualificationLevel?: "10th_pass" | "12th_pass" | "diploma" | "graduate" | "postgraduate" | "doctorate" | "any";
  isFresherFriendly?: boolean;
  minSalary?: number | null;
  maxSalary?: number | null;
  salaryCurrency?: string;
  skills?: string[];
  applicationType: "internal" | "external";
  applyUrl?: string | null;
}

export async function createEmployerVacancyAction(
  input: CreateVacancyInput
): Promise<{ success: boolean; error?: string; jobId?: string }> {
  // 1. Authenticate user
  const user = await getServerUser();
  if (!user) {
    return { success: false, error: "Authentication required to publish a vacancy." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { success: false, error: "Database client is unavailable." };
  }

  // 2. Verify employer role and check employer profile verification status
  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleRow?.role !== "employer" && roleRow?.role !== "admin") {
    return {
      success: false,
      error: "Only authorized employer or admin accounts can post vacancies.",
    };
  }

  // Check verification status from employer_profiles
  const { data: employerProfile } = await supabase
    .from("employer_profiles")
    .select("company_name, verification_status")
    .eq("user_id", user.id)
    .maybeSingle();

  const isVerified =
    roleRow?.role === "admin" || employerProfile?.verification_status === "verified";

  // Rule: Unverified employers post jobs as 'draft' / pending moderation by default
  const initialStatus = isVerified ? "active" : "draft";

  // 3. Validate input
  if (!input.title || input.title.trim().length < 3) {
    return { success: false, error: "Please provide a valid job title." };
  }
  if (!input.description || input.description.trim().length < 20) {
    return { success: false, error: "Job description must be at least 20 characters." };
  }
  if (!input.location) {
    return { success: false, error: "Job location is required." };
  }

  const companyName = employerProfile?.company_name || user.user_metadata?.company_name || "Hiring Partner";
  const companySlug = slugify(companyName);
  const baseSlug = slugify(`${input.title}-${companyName}`);
  const uniqueSuffix = Math.random().toString(36).substring(2, 7);
  const jobSlug = `${baseSlug}-${uniqueSuffix}`;

  try {
    // 4. Ensure company record exists in companies table
    const { data: existingComp } = await supabase
      .from("companies")
      .select("id")
      .eq("slug", companySlug)
      .maybeSingle();

    let companyId = existingComp?.id;

    if (!companyId) {
      const { data: newComp, error: compErr } = await supabase
        .from("companies")
        .insert({
          name: companyName,
          slug: companySlug,
          verification_status: isVerified ? "verified" : "pending",
          application_method: input.applicationType === "internal" ? "internal" : "external",
        })
        .select("id")
        .single();

      if (!compErr && newComp) {
        companyId = newComp.id;
      }
    }

    // 5. Insert Job into public.jobs table
    const { data: insertedJob, error: jobErr } = await supabase
      .from("jobs")
      .insert({
        company_id: companyId || null,
        employer_user_id: user.id,
        title: input.title.trim(),
        slug: jobSlug,
        description: input.description.trim(),
        requirements: input.requirements?.trim() || null,
        responsibilities: input.responsibilities?.trim() || null,
        skills: input.skills || [],
        location: input.location.trim(),
        work_arrangement: input.workArrangement,
        employment_type: input.employmentType,
        experience_level: input.experienceLevel,
        min_salary: input.minSalary || null,
        max_salary: input.maxSalary || null,
        salary_currency: input.salaryCurrency || "INR",
        salary_visible: Boolean(input.minSalary || input.maxSalary),
        application_type: input.applicationType,
        source_provider: "internal",
        source_name: companyName,
        external_job_id: `EMP-${Date.now().toString(36).toUpperCase()}`,
        canonical_url: `https://jobs.toolout.online/jobs/${jobSlug}`,
        apply_url: input.applyUrl || null,
        status: initialStatus,
      })
      .select("id")
      .single();

    if (jobErr) {
      return { success: false, error: jobErr.message };
    }

    revalidatePath("/jobs");
    revalidatePath("/employer");
    revalidatePath("/companies");

    return {
      success: true,
      jobId: insertedJob.id,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create vacancy.",
    };
  }
}

export async function getEmployerJobsAction(): Promise<{
  jobs: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    created_at: string;
    application_type: string;
    applicant_count?: number;
  }>;
}> {
  const user = await getServerUser();
  if (!user) return { jobs: [] };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { jobs: [] };

  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, slug, status, created_at, application_type")
    .eq("employer_user_id", user.id)
    .order("created_at", { ascending: false });

  if (!jobs || jobs.length === 0) return { jobs: [] };

  // Fetch count of applications for each job
  const jobIds = jobs.map((j) => j.id);
  const { data: apps } = await supabase
    .from("job_applications")
    .select("job_id")
    .in("job_id", jobIds);

  const countMap = (apps || []).reduce<Record<string, number>>((acc, app) => {
    acc[app.job_id] = (acc[app.job_id] || 0) + 1;
    return acc;
  }, {});

  return {
    jobs: jobs.map((j) => ({
      ...j,
      applicant_count: countMap[j.id] || 0,
    })),
  };
}

export async function updateApplicantStatusAction(
  applicationId: string,
  newStatus: "submitted" | "reviewing" | "shortlisted" | "interview" | "rejected" | "hired",
  hiringNotes?: string
): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Authentication required." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable." };

  // Verify ownership of the job this application belongs to
  const { data: appData, error: appErr } = await supabase
    .from("job_applications")
    .select("id, user_id, job_id, status, job:jobs(id, title, employer_user_id)")
    .eq("id", applicationId)
    .single();

  if (appErr || !appData) {
    return { success: false, error: "Application not found." };
  }

  const job = appData.job as any;
  if (!job || (job.employer_user_id !== user.id)) {
    // Check if user is admin
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (roleRow?.role !== "admin") {
      return { success: false, error: "Unauthorized to update this candidate application." };
    }
  }

  const updatePayload: Record<string, any> = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  if (hiringNotes !== undefined) {
    updatePayload.hiring_notes = hiringNotes;
  }

  const { error: updateErr } = await supabase
    .from("job_applications")
    .update(updatePayload)
    .eq("id", applicationId);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  // Notify candidate of status update
  if (appData.user_id) {
    const statusTitles: Record<string, string> = {
      reviewing: "Application Under Review",
      shortlisted: "Application Shortlisted! 🎉",
      interview: "Interview Stage Reached! 📞",
      rejected: "Application Status Update",
      hired: "Job Offer / Hired! 🌟",
    };

    await supabase.from("in_app_notifications").insert({
      user_id: appData.user_id,
      title: statusTitles[newStatus] || "Application Update",
      message: `Your application for "${job.title}" has been moved to: ${newStatus.toUpperCase()}.`,
      link_url: "/candidate/applications",
      type: "application_status",
    });
  }

  // Audit log entry
  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "update_applicant_status",
    target_type: "job_application",
    target_id: applicationId,
    details: {
      job_id: job.id,
      previous_status: appData.status,
      new_status: newStatus,
    },
  });

  revalidatePath(`/employer/jobs/${job.id}/applicants`);
  revalidatePath("/candidate/applications");
  return { success: true };
}

