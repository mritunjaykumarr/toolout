import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAuth } from "@/lib/auth/server";
import { createServerClient } from "@/lib/supabase/server";
import ApplicantsManagerClient from "./ApplicantsManagerClient";
import { ArrowLeft } from "lucide-react";

interface Props {
  params: Promise<{
    jobId: string;
  }>;
}

export const metadata = {
  title: "Candidate Applicants | Employer Operations",
  description: "Review candidates, resumes, and manage applicant hiring pipeline",
};

export default async function JobApplicantsPage({ params }: Props) {
  const { jobId } = await params;
  const auth = await requireAuth({ allowedRoles: ["employer", "admin"], currentPath: `/employer/jobs/${jobId}/applicants` });
  const supabase = await createServerClient();

  if (!supabase) {
    redirect("/employer");
  }

  // 1. Fetch Job and confirm ownership
  const { data: job, error: jobErr } = await supabase
    .from("jobs")
    .select("id, title, slug, employer_user_id, status, created_at")
    .eq("id", jobId)
    .single();

  if (jobErr || !job) {
    redirect("/employer");
  }

  // Authorization check: User must own the job or be an admin
  if (job.employer_user_id !== auth.user.id && auth.role !== "admin") {
    redirect("/employer");
  }

  // 2. Fetch applications with candidate details and resumes
  const { data: applications } = await supabase
    .from("job_applications")
    .select(`
      id, job_id, user_id, resume_id, application_type, status, candidate_name, candidate_email,
      cover_note, hiring_notes, applied_at,
      resume:candidate_resumes(id, file_name, file_size, storage_path)
    `)
    .eq("job_id", jobId)
    .order("applied_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Link
            href="/employer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Vacancy Management
          </Link>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Applicants: {job.title}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Manage pipeline, candidate profiles, and private hiring notes.
              </p>
            </div>
            <Link
              href={`/jobs/${job.slug}`}
              target="_blank"
              className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
            >
              View Public Listing
            </Link>
          </div>
        </div>

        <ApplicantsManagerClient
          jobId={job.id}
          jobTitle={job.title}
          initialApplications={(applications || []) as any}
        />
      </div>
    </div>
  );
}
