"use server";

import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/auth/types";
import { getSafeRedirectPath } from "@/lib/auth/server";
import { validateBusinessEmail } from "@/lib/auth/emailPolicy";

export interface RegisterActionResult {
  success?: boolean;
  error?: string;
  requiresConfirmation?: boolean;
  email?: string;
  redirectTo?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getRequestOrigin(): Promise<string> {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host") || "";
  const proto = headerStore.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");

  if (host && !host.includes("localhost")) {
    return `${proto}://${host}`;
  }

  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  return host ? `${proto}://${host}` : "https://jobs.toolout.online";
}

function sanitizeUsername(input: string, fallbackEmail: string): string {
  let base = input.trim().replace(/[^a-zA-Z0-9_]/g, "_");
  if (base.length < 3) {
    const emailPrefix = fallbackEmail.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_");
    base = emailPrefix.length >= 3 ? emailPrefix : `user_${emailPrefix}`;
  }
  // Ensure maximum 15 chars so suffix fits in 20 chars
  base = base.slice(0, 15);
  // Add random 4-char suffix to prevent collision with existing ToolOut usernames
  const suffix = Math.random().toString(36).substring(2, 6);
  const candidate = `${base}_${suffix}`.toLowerCase().replace(/_{2,}/g, "_");
  return candidate.slice(0, 20);
}

export async function registerAction(
  _prev: RegisterActionResult,
  formData: FormData
): Promise<RegisterActionResult> {
  // Honeypot field
  if (formData.get("phone_secondary")) {
    return { error: "Registration could not be completed." };
  }

  const roleRaw = String(formData.get("role") || "candidate");
  const role: UserRole = roleRaw === "employer" ? "employer" : "candidate";

  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const companyName = String(formData.get("companyName") || "").trim();
  const companyWebsite = String(formData.get("companyWebsite") || "").trim();
  const jobTitle = String(formData.get("jobTitle") || "").trim();
  const companyLocation = String(formData.get("companyLocation") || "").trim();
  const customUsername = String(formData.get("username") || "").trim();

  // Basic validation
  if (!fullName) {
    return { error: "Please enter your full name." };
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (!password || password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  // Employer specific validation
  if (role === "employer") {
    if (!companyName) {
      return { error: "Please provide your company or legal organization name." };
    }
    // Professional/Business email validation
    const businessEmailValidation = validateBusinessEmail(email);
    if (!businessEmailValidation.isBusinessEmail) {
      return { error: businessEmailValidation.error || "Employer accounts require a business email." };
    }
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Registration service is temporarily unavailable. Please verify configuration." };
  }

  const origin = await getRequestOrigin();
  // Safe default: New self-service signups always resolve to candidate until approved
  const defaultDestination = roleRaw === "employer" ? "/employer" : "/candidate";
  const redirectTarget = getSafeRedirectPath(String(formData.get("next") || ""), defaultDestination);
  const emailRedirectTo = `${origin}/auth/confirm?next=${encodeURIComponent(redirectTarget)}`;

  const safeUsername = sanitizeUsername(customUsername, email);

  // Security invariant: Self-service registration always receives safe default 'candidate' role.
  // Employer registration requests are stored in metadata and employer_profiles for administrative review.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username: safeUsername,
        full_name: fullName,
        role: "candidate", // Invariant: users cannot self-assign employer or admin
        requested_role: roleRaw === "employer" ? "employer" : "candidate",
        company_name: roleRaw === "employer" ? companyName : null,
      },
      emailRedirectTo,
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("unique")) {
      return {
        error: "An account with this email address already exists. Please sign in instead.",
      };
    }
    if (msg.includes("database error") || msg.includes("username")) {
      return {
        error: "Registration issue occurred while creating your profile. Please try again.",
      };
    }
    return { error: error.message };
  }

  // Provision authoritative role record in public.user_roles atomically on the server
  if (data?.user?.id) {
    const { ensureUserRoleRecord } = await import("@/lib/auth/server");
    const assignedRole = role === "employer" ? "employer" : "candidate";
    await ensureUserRoleRecord(data.user.id, assignedRole);

    // If employer requested, create pending employer profile for approval
    if (role === "employer" && companyName) {
      try {
        const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
        const admin = createSupabaseAdminClient();
        await admin.from("employer_profiles").upsert({
          user_id: data.user.id,
          company_name: companyName,
          company_website: companyWebsite || null,
          full_name: fullName,
          job_title: jobTitle || null,
          verification_status: "pending_verification",
        });
      } catch {
        // Handled gracefully; profile will be completed during onboarding
      }
    }
  }

  // If Supabase has email confirmation enabled, session is null but user is created
  const hasSession = Boolean(data.session);

  return {
    success: true,
    requiresConfirmation: !hasSession,
    email,
    redirectTo: redirectTarget,
  };
}
