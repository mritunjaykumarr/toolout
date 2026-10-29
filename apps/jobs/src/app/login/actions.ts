"use server";

import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSafeRedirectPath } from "@/lib/auth/server";

export interface LoginActionResult {
  success?: boolean;
  error?: string;
  needsConfirmation?: boolean;
  redirectTo?: string;
}

export interface ResetActionResult {
  sent?: boolean;
  error?: string;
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

async function resolveEmailFromIdentifier(identifier: string): Promise<string | null> {
  if (EMAIL_REGEX.test(identifier)) {
    return identifier;
  }

  // Attempt username resolution if service role key is present
  try {
    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id")
      .eq("username", identifier)
      .maybeSingle();

    if (profile?.id) {
      const { data } = await admin.auth.admin.getUserById(profile.id);
      return data.user?.email || null;
    }
  } catch {
    // Admin client not configured or error — fallback requires email
  }
  return null;
}

export async function signInAction(_prev: LoginActionResult, formData: FormData): Promise<LoginActionResult> {
  // Honeypot check
  if (formData.get("website")) {
    return { error: "Submission could not be processed." };
  }

  const identifier = String(formData.get("identifier") || "").trim();
  const password = String(formData.get("password") || "");
  const nextRaw = String(formData.get("next") || "");

  if (!identifier || !password) {
    return { error: "Please enter both your email address and password." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Authentication service is temporarily unavailable. Please verify configuration." };
  }

  let email: string | null = null;
  if (EMAIL_REGEX.test(identifier)) {
    email = identifier;
  } else {
    email = await resolveEmailFromIdentifier(identifier);
    if (!email) {
      return {
        error: "Please sign in with your email address (username login requires account email verification).",
      };
    }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.code === "email_not_confirmed" || /confirm/i.test(error.message)) {
      return {
        needsConfirmation: true,
        error: "Your email address has not been confirmed yet. Please click the link sent to your inbox.",
      };
    }
    return { error: "Incorrect email or password. Please try again." };
  }

  if (!data.user) {
    return { error: "Could not create user session. Please try again." };
  }

  // Determine safe redirect destination based on authoritative database role
  const { getServerUserRole } = await import("@/lib/auth/server");
  const role = await getServerUserRole(data.user);

  let defaultDestination = "/candidate";
  if (role === "admin") {
    defaultDestination = "/admin";
  } else if (role === "employer") {
    defaultDestination = "/employer";
  }

  // Validate nextRaw: If the requested next path requires employer/admin role but the user is candidate,
  // do not redirect to employer path (avoid confusing redirect loops).
  let requestedDestination = nextRaw ? getSafeRedirectPath(nextRaw, defaultDestination) : defaultDestination;

  if (role === "candidate" && (requestedDestination.startsWith("/employer") || requestedDestination.startsWith("/admin"))) {
    requestedDestination = "/candidate?notice=role_restricted";
  } else if (role === "employer" && requestedDestination.startsWith("/candidate")) {
    requestedDestination = "/employer?notice=role_restricted";
  }

  return {
    success: true,
    redirectTo: requestedDestination,
  };
}

export async function requestPasswordResetAction(
  _prev: ResetActionResult,
  formData: FormData
): Promise<ResetActionResult> {
  const email = String(formData.get("email") || "").trim();
  if (!EMAIL_REGEX.test(email)) {
    return { error: "Please provide a valid registered email address." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Service is temporarily unavailable." };
  }

  const origin = await getRequestOrigin();
  const redirectTo = `${origin}/auth/confirm?type=recovery&next=/auth/reset`;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    console.warn("[ToolOut Jobs] Password reset request failed:", error.message);
  }

  // Always return sent: true to avoid user enumeration
  return { sent: true };
}
