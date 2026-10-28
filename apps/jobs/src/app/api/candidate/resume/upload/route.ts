import { NextRequest, NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { uploadToR2 } from "@/lib/storage/r2";
import { sanitizeFileName } from "@/lib/utils/candidateValidation";

export const runtime = "nodejs";
export const maxDuration = 60;

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB limit strictly enforced

export async function POST(request: NextRequest) {
  // 1. Authenticate user
  const user = await getServerUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required to upload resume." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database client unavailable." }, { status: 500 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const resumeTitle = (formData.get("title") as string)?.trim() || "My Resume";
    const makePrimary = formData.get("is_primary") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please choose a valid resume file." }, { status: 400 });
    }

    // 2. Validate MIME type
    let mimeType = file.type;
    const lowerName = file.name.toLowerCase();
    if (!mimeType || mimeType === "application/octet-stream") {
      if (lowerName.endsWith(".pdf")) mimeType = "application/pdf";
      else if (lowerName.endsWith(".docx")) mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      else if (lowerName.endsWith(".doc")) mimeType = "application/msword";
    }

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Only PDF, DOC, and DOCX files are supported." },
        { status: 400 }
      );
    }

    // 3. Enforce 10 MB size limit
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size must be between 1 byte and 10 MB. Provided: ${(file.size / (1024 * 1024)).toFixed(1)} MB` },
        { status: 400 }
      );
    }

    // 4. Generate private R2 object key
    const safeName = sanitizeFileName(file.name);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const uniqueId = crypto.randomUUID();
    const r2Key = `resumes/${user.id}/${dateStamp}/${uniqueId}-${safeName}`;

    // 5. Upload buffer to R2
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const uploadResult = await uploadToR2({
      key: r2Key,
      fileBuffer,
      contentType: mimeType,
    });

    if (!uploadResult.success) {
      return NextResponse.json(
        { error: uploadResult.error || "Failed to upload resume to private storage." },
        { status: 502 }
      );
    }

    // 6. Handle primary resume constraint: if makePrimary, unset other primary resumes for this user
    if (makePrimary) {
      await supabase
        .from("candidate_resumes")
        .update({ is_primary: false })
        .eq("user_id", user.id);
    } else {
      // If candidate has 0 resumes, make this first resume primary by default
      const { count } = await supabase
        .from("candidate_resumes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      if ((count ?? 0) === 0) {
        // First resume becomes primary
      }
    }

    // Check if any primary resume exists
    const { data: primaryCheck } = await supabase
      .from("candidate_resumes")
      .select("id")
      .eq("user_id", user.id)
      .eq("is_primary", true)
      .maybeSingle();

    const isPrimaryToSet = makePrimary || !primaryCheck;

    // 7. Insert metadata into candidate_resumes table
    const { data: resumeRow, error: dbError } = await supabase
      .from("candidate_resumes")
      .insert({
        user_id: user.id,
        r2_object_key: r2Key,
        file_name: file.name,
        file_size_bytes: file.size,
        mime_type: mimeType,
        resume_title: resumeTitle,
        is_primary: isPrimaryToSet,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database insert candidate_resumes error:", dbError);
      return NextResponse.json(
        { error: "Resume uploaded, but failed to save record to profile database." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      resume: resumeRow,
    });
  } catch (err: unknown) {
    console.error("Resume upload exception:", err);
    return NextResponse.json(
      { error: "Internal server error occurred while processing resume." },
      { status: 500 }
    );
  }
}
