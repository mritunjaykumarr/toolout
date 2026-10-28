"use server";

import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CandidateProfile,
  CandidateExperience,
  CandidateEducation,
  CandidateSkill,
  CandidateProject,
  CandidateCertification,
  CandidatePreferences,
  FullCandidateProfileData,
} from "@/types/candidate";
import { revalidatePath } from "next/cache";

export async function getCandidateProfileData(): Promise<FullCandidateProfileData | null> {
  const user = await getServerUser();
  if (!user) return null;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  try {
    // 1. Candidate Profile
    const { data: profile } = await supabase
      .from("candidate_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    // 2. Experiences
    const { data: experiences } = await supabase
      .from("candidate_experiences")
      .select("*")
      .eq("user_id", user.id)
      .order("start_date", { ascending: false });

    // 3. Education
    const { data: education } = await supabase
      .from("candidate_education")
      .select("*")
      .eq("user_id", user.id)
      .order("start_date", { ascending: false });

    // 4. Skills
    const { data: skills } = await supabase
      .from("candidate_skills")
      .select("*")
      .eq("user_id", user.id)
      .order("is_primary", { ascending: false });

    // 5. Projects
    const { data: projects } = await supabase
      .from("candidate_projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    // 6. Certifications
    const { data: certifications } = await supabase
      .from("candidate_certifications")
      .select("*")
      .eq("user_id", user.id)
      .order("issue_date", { ascending: false });

    // 7. Resumes
    const { data: resumes } = await supabase
      .from("candidate_resumes")
      .select("*")
      .eq("user_id", user.id)
      .order("is_primary", { ascending: false });

    // 8. Preferences
    const { data: preferences } = await supabase
      .from("candidate_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    return {
      profile: profile || null,
      experiences: experiences || [],
      education: education || [],
      skills: skills || [],
      projects: projects || [],
      certifications: certifications || [],
      resumes: resumes || [],
      preferences: preferences || null,
    };
  } catch (err) {
    console.error("Error fetching candidate profile data:", err);
    return null;
  }
}

/**
 * Saves candidate profile basic info & onboarding step progress.
 */
export async function saveProfileBasicAction(
  profileData: Partial<CandidateProfile>,
  stepToSet?: number
): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const payload: Partial<CandidateProfile> & { user_id: string } = {
      ...profileData,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    if (stepToSet && stepToSet >= 1 && stepToSet <= 7) {
      payload.onboarding_step = stepToSet;
    }

    const { error } = await supabase
      .from("candidate_profiles")
      .upsert(payload, { onConflict: "user_id" });

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/candidate");
    revalidatePath("/candidate/onboarding");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save profile" };
  }
}

/**
 * Saves a work experience item (create or update).
 */
export async function saveExperienceAction(
  experience: CandidateExperience
): Promise<{ success: boolean; error?: string; id?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const payload = {
      ...experience,
      user_id: user.id,
      end_date: experience.is_current ? null : experience.end_date || null,
    };

    if (payload.id) {
      const { error } = await supabase
        .from("candidate_experiences")
        .update(payload)
        .eq("id", payload.id)
        .eq("user_id", user.id);
      if (error) return { success: false, error: error.message };
      return { success: true, id: payload.id };
    } else {
      const { data, error } = await supabase
        .from("candidate_experiences")
        .insert(payload)
        .select("id")
        .single();
      if (error) return { success: false, error: error.message };
      return { success: true, id: data.id };
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save experience" };
  }
}

/**
 * Deletes a work experience item.
 */
export async function deleteExperienceAction(id: string): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { error } = await supabase
    .from("candidate_experiences")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Saves an education item (create or update).
 */
export async function saveEducationAction(
  edu: CandidateEducation
): Promise<{ success: boolean; error?: string; id?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const payload = {
      ...edu,
      user_id: user.id,
      end_date: edu.is_current ? null : edu.end_date || null,
    };

    if (payload.id) {
      const { error } = await supabase
        .from("candidate_education")
        .update(payload)
        .eq("id", payload.id)
        .eq("user_id", user.id);
      if (error) return { success: false, error: error.message };
      return { success: true, id: payload.id };
    } else {
      const { data, error } = await supabase
        .from("candidate_education")
        .insert(payload)
        .select("id")
        .single();
      if (error) return { success: false, error: error.message };
      return { success: true, id: data.id };
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save education" };
  }
}

/**
 * Deletes an education item.
 */
export async function deleteEducationAction(id: string): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { error } = await supabase
    .from("candidate_education")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Saves candidate skills (batch replace or upsert).
 */
export async function saveSkillsAction(skills: CandidateSkill[]): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    // Delete existing skills
    await supabase.from("candidate_skills").delete().eq("user_id", user.id);

    if (skills.length > 0) {
      const rows = skills.map((s) => ({
        user_id: user.id,
        name: s.name.trim(),
        category: s.category || "technical",
        proficiency: s.proficiency || "intermediate",
        years_experience: s.years_experience || null,
        is_primary: Boolean(s.is_primary),
      }));

      const { error } = await supabase.from("candidate_skills").insert(rows);
      if (error) return { success: false, error: error.message };

      // Update skills array in candidate_profiles for quick lookup
      await supabase
        .from("candidate_profiles")
        .update({ skills: skills.map((s) => s.name.trim()) })
        .eq("user_id", user.id);
    }

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save skills" };
  }
}

/**
 * Saves a project item (create or update).
 */
export async function saveProjectAction(
  project: CandidateProject
): Promise<{ success: boolean; error?: string; id?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const payload = {
      ...project,
      user_id: user.id,
      end_date: project.is_ongoing ? null : project.end_date || null,
    };

    if (payload.id) {
      const { error } = await supabase
        .from("candidate_projects")
        .update(payload)
        .eq("id", payload.id)
        .eq("user_id", user.id);
      if (error) return { success: false, error: error.message };
      return { success: true, id: payload.id };
    } else {
      const { data, error } = await supabase
        .from("candidate_projects")
        .insert(payload)
        .select("id")
        .single();
      if (error) return { success: false, error: error.message };
      return { success: true, id: data.id };
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save project" };
  }
}

/**
 * Deletes a project.
 */
export async function deleteProjectAction(id: string): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { error } = await supabase
    .from("candidate_projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Saves a certification item (create or update).
 */
export async function saveCertificationAction(
  cert: CandidateCertification
): Promise<{ success: boolean; error?: string; id?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const payload = {
      ...cert,
      user_id: user.id,
      expiration_date: cert.does_not_expire ? null : cert.expiration_date || null,
    };

    if (payload.id) {
      const { error } = await supabase
        .from("candidate_certifications")
        .update(payload)
        .eq("id", payload.id)
        .eq("user_id", user.id);
      if (error) return { success: false, error: error.message };
      return { success: true, id: payload.id };
    } else {
      const { data, error } = await supabase
        .from("candidate_certifications")
        .insert(payload)
        .select("id")
        .single();
      if (error) return { success: false, error: error.message };
      return { success: true, id: data.id };
    }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save certification" };
  }
}

/**
 * Deletes a certification.
 */
export async function deleteCertificationAction(id: string): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  const { error } = await supabase
    .from("candidate_certifications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

/**
 * Saves candidate preferences.
 */
export async function savePreferencesAction(
  preferences: CandidatePreferences
): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const payload = {
      ...preferences,
      user_id: user.id,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("candidate_preferences")
      .upsert(payload, { onConflict: "user_id" });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to save preferences" };
  }
}

/**
 * Finalizes candidate onboarding wizard.
 */
export async function completeOnboardingAction(): Promise<{ success: boolean; error?: string }> {
  const user = await getServerUser();
  if (!user) return { success: false, error: "Unauthenticated" };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { success: false, error: "Database client unavailable" };

  try {
    const { error } = await supabase
      .from("candidate_profiles")
      .update({
        onboarding_completed: true,
        onboarding_step: 7,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/candidate");
    revalidatePath("/candidate/onboarding");
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Failed to complete onboarding" };
  }
}
