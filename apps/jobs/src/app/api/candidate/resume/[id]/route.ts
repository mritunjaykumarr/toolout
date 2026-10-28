import { NextRequest, NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteFromR2 } from "@/lib/storage/r2";

export const runtime = "nodejs";

export async function DELETE(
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

  // 1. Fetch resume and verify candidate ownership
  const { data: resume, error: fetchErr } = await supabase
    .from("candidate_resumes")
    .select("id, user_id, r2_object_key, is_primary")
    .eq("id", resumeId)
    .single();

  if (fetchErr || !resume) {
    return NextResponse.json({ error: "Resume not found or access denied." }, { status: 404 });
  }

  if (resume.user_id !== user.id) {
    return NextResponse.json({ error: "Cannot delete resume owned by another candidate." }, { status: 403 });
  }

  // 2. Delete row from database
  const { error: dbDeleteErr } = await supabase
    .from("candidate_resumes")
    .delete()
    .eq("id", resumeId);

  if (dbDeleteErr) {
    return NextResponse.json({ error: "Failed to delete resume record." }, { status: 500 });
  }

  // 3. Delete file from Cloudflare R2
  await deleteFromR2(resume.r2_object_key);

  // 4. If deleted resume was primary, designate newest remaining resume as primary
  if (resume.is_primary) {
    const { data: nextResume } = await supabase
      .from("candidate_resumes")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (nextResume) {
      await supabase
        .from("candidate_resumes")
        .update({ is_primary: true })
        .eq("id", nextResume.id);
    }
  }

  return NextResponse.json({ success: true });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id: resumeId } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database client unavailable." }, { status: 500 });
  }

  // Verify ownership
  const { data: resume, error: fetchErr } = await supabase
    .from("candidate_resumes")
    .select("id, user_id")
    .eq("id", resumeId)
    .single();

  if (fetchErr || !resume || resume.user_id !== user.id) {
    return NextResponse.json({ error: "Resume not found or access denied." }, { status: 404 });
  }

  // Safe primary resume switch:
  // Step A: Set all existing resumes for this candidate to false
  await supabase
    .from("candidate_resumes")
    .update({ is_primary: false })
    .eq("user_id", user.id);

  // Step B: Set target resume to true
  const { data: updated, error: updateErr } = await supabase
    .from("candidate_resumes")
    .update({ is_primary: true })
    .eq("id", resumeId)
    .select()
    .single();

  if (updateErr) {
    return NextResponse.json({ error: "Failed to set primary resume." }, { status: 500 });
  }

  return NextResponse.json({ success: true, resume: updated });
}
