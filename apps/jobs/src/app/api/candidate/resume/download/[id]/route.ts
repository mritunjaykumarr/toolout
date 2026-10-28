import { NextRequest, NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { generateR2PresignedDownloadUrl } from "@/lib/storage/r2";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id: resumeId } = await context.params;
  if (!resumeId) {
    return NextResponse.json({ error: "Resume ID is required." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database client unavailable." }, { status: 500 });
  }

  // Fetch resume metadata with RLS protection (authenticated user can only read own resume, or verified employer in job application)
  const { data: resume, error } = await supabase
    .from("candidate_resumes")
    .select("id, user_id, r2_object_key, file_name, mime_type")
    .eq("id", resumeId)
    .single();

  if (error || !resume) {
    return NextResponse.json({ error: "Resume not found or access denied." }, { status: 404 });
  }

  // Double-check ownership: candidate can access their own resume
  if (resume.user_id !== user.id) {
    // Check if requester is verified employer or admin
    const { data: userRole } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (userRole?.role !== "admin" && userRole?.role !== "employer") {
      return NextResponse.json({ error: "Unauthorized access to resume file." }, { status: 403 });
    }

    // If employer (and not admin), must verify that this candidate actually applied to one of the employer's jobs with this resume
    if (userRole?.role === "employer") {
      const { data: applicationRecord } = await supabase
        .from("job_applications")
        .select(`
          id, resume_id,
          job:jobs!inner(employer_user_id)
        `)
        .eq("resume_id", resumeId)
        .eq("jobs.employer_user_id", user.id)
        .maybeSingle();

      if (!applicationRecord) {
        return NextResponse.json(
          { error: "Unauthorized: You may only download resumes of candidates who applied to your vacancies." },
          { status: 403 }
        );
      }
    }
  }

  // Generate 15-minute presigned download URL
  const downloadUrl = generateR2PresignedDownloadUrl(resume.r2_object_key, 900);
  if (!downloadUrl) {
    return NextResponse.json({ error: "Failed to generate secure download link." }, { status: 502 });
  }

  // Redirect client to presigned URL
  return NextResponse.redirect(downloadUrl, {
    status: 307,
    headers: {
      "Content-Disposition": `attachment; filename="${encodeURIComponent(resume.file_name)}"`,
    },
  });
}
