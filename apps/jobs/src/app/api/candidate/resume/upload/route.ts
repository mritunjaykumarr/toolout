import { NextRequest, NextResponse } from "next/server";
import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { uploadToR2 } from "@/lib/storage/r2";
import { sanitizeFileName } from "@/lib/utils/candidateValidation";
import { extractResumeText, parseResumeWithAI } from "@/lib/resume/parser";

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
    const autoFillProfile = formData.get("auto_fill") !== "false"; // Auto-fill profile by default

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

    // 8. Auto-parse resume text and auto-populate candidate profile
    let parsedProfile = null;
    let autoFilledFields: string[] = [];

    if (autoFillProfile) {
      try {
        const rawText = await extractResumeText(fileBuffer, mimeType);
        if (rawText && rawText.trim().length > 20) {
          parsedProfile = await parseResumeWithAI(rawText);

          // Prepare updates for candidate_profiles table
          const profileUpdates: Record<string, unknown> = {
            updated_at: new Date().toISOString(),
          };

          if (parsedProfile.full_name) {
            profileUpdates.full_name = parsedProfile.full_name;
            autoFilledFields.push("Full Name");
          }
          if (parsedProfile.headline) {
            profileUpdates.headline = parsedProfile.headline;
            autoFilledFields.push("Headline");
          }
          if (parsedProfile.phone) {
            profileUpdates.phone = parsedProfile.phone;
            autoFilledFields.push("Phone");
          }
          if (parsedProfile.city) {
            profileUpdates.city = parsedProfile.city;
            autoFilledFields.push("City");
          }
          if (parsedProfile.state) {
            profileUpdates.state = parsedProfile.state;
            autoFilledFields.push("State");
          }
          if (parsedProfile.country) {
            profileUpdates.country = parsedProfile.country;
            autoFilledFields.push("Country");
          }
          if (typeof parsedProfile.experience_years === "number") {
            profileUpdates.experience_years = parsedProfile.experience_years;
            autoFilledFields.push("Years of Experience");
          }
          if (parsedProfile.primary_role) {
            profileUpdates.primary_role = parsedProfile.primary_role;
            autoFilledFields.push("Primary Role");
          }
          if (parsedProfile.skills && parsedProfile.skills.length > 0) {
            profileUpdates.skills = parsedProfile.skills;
            autoFilledFields.push("Skills");
          }
          if (parsedProfile.bio) {
            profileUpdates.bio = parsedProfile.bio;
            autoFilledFields.push("Bio / Summary");
          }
          if (parsedProfile.linkedin_url) {
            profileUpdates.linkedin_url = parsedProfile.linkedin_url;
            autoFilledFields.push("LinkedIn");
          }
          if (parsedProfile.github_url) {
            profileUpdates.github_url = parsedProfile.github_url;
            autoFilledFields.push("GitHub");
          }
          if (parsedProfile.portfolio_url) {
            profileUpdates.portfolio_url = parsedProfile.portfolio_url;
            autoFilledFields.push("Portfolio");
          }
          if (parsedProfile.current_company) {
            profileUpdates.current_company = parsedProfile.current_company;
          }
          if (parsedProfile.current_job_title) {
            profileUpdates.current_job_title = parsedProfile.current_job_title;
          }

          // Upsert candidate profile
          await supabase.from("candidate_profiles").upsert(
            {
              user_id: user.id,
              ...profileUpdates,
            },
            { onConflict: "user_id" }
          );

          // Insert extracted skills to candidate_skills table
          if (parsedProfile.skills && parsedProfile.skills.length > 0) {
            const skillRows = parsedProfile.skills.slice(0, 15).map((skillName, idx) => ({
              user_id: user.id,
              skill_name: skillName,
              is_primary: idx < 5,
            }));
            await supabase.from("candidate_skills").upsert(skillRows, {
              onConflict: "user_id,skill_name",
              ignoreDuplicates: true,
            });
          }

          // Insert extracted experiences if provided
          if (parsedProfile.experiences && parsedProfile.experiences.length > 0) {
            for (const exp of parsedProfile.experiences.slice(0, 5)) {
              if (exp.company_name && exp.job_title) {
                // Ensure valid start_date format YYYY-MM-DD
                let startDate = exp.start_date;
                if (/^\d{4}$/.test(startDate)) startDate = `${startDate}-01-01`;
                else if (/^\d{4}-\d{2}$/.test(startDate)) startDate = `${startDate}-01`;

                let endDate = exp.end_date;
                if (endDate && /^\d{4}$/.test(endDate)) endDate = `${endDate}-01-01`;
                else if (endDate && /^\d{4}-\d{2}$/.test(endDate)) endDate = `${endDate}-01`;

                await supabase.from("candidate_experiences").insert({
                  user_id: user.id,
                  company_name: exp.company_name,
                  job_title: exp.job_title,
                  start_date: startDate || new Date().toISOString().slice(0, 10),
                  end_date: exp.is_current ? null : endDate,
                  is_current: exp.is_current,
                  responsibilities: exp.responsibilities || null,
                  technologies: Array.isArray(exp.technologies) ? exp.technologies : [],
                });
              }
            }
          }

          // Insert extracted education if provided
          if (parsedProfile.education && parsedProfile.education.length > 0) {
            for (const edu of parsedProfile.education.slice(0, 3)) {
              if (edu.institution_name && edu.degree) {
                let startDate = edu.start_date;
                if (/^\d{4}$/.test(startDate)) startDate = `${startDate}-01-01`;
                else if (/^\d{4}-\d{2}$/.test(startDate)) startDate = `${startDate}-01`;

                let endDate = edu.end_date;
                if (endDate && /^\d{4}$/.test(endDate)) endDate = `${endDate}-01-01`;
                else if (endDate && /^\d{4}-\d{2}$/.test(endDate)) endDate = `${endDate}-01`;

                await supabase.from("candidate_education").insert({
                  user_id: user.id,
                  institution_name: edu.institution_name,
                  degree: edu.degree,
                  field_of_study: edu.field_of_study || null,
                  start_date: startDate || new Date().toISOString().slice(0, 10),
                  end_date: edu.is_current ? null : endDate,
                  is_current: edu.is_current,
                });
              }
            }
          }
        }
      } catch (parseError) {
        console.warn("[Resume Auto-Fill Non-Fatal Error]:", parseError);
      }
    }

    return NextResponse.json({
      success: true,
      resume: resumeRow,
      parsedProfile,
      autoFilledFields,
    });
  } catch (err: unknown) {
    console.error("Resume upload exception:", err);
    return NextResponse.json(
      { error: "Internal server error occurred while processing resume." },
      { status: 500 }
    );
  }
}
