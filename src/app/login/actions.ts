"use server";

import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type LoginState = {
  error?: string;
  needsConfirmation?: boolean;
  success?: boolean;
  redirectTo?: string;
};
export type ResetState = { error?: string; sent?: boolean };

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const DEFAULT_SITE_ORIGIN = "https://www.toolout.online";

function getSiteOrigin(host: string, proto: string) {
  // Hosting proxies sometimes forward their internal localhost address to a
  // Server Action, so production must not derive email links from Host alone.
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") return DEFAULT_SITE_ORIGIN;
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

// Sign-in accepts a username OR an email. An email signs in directly (no secret needed). A
// username must be mapped to its email, which means reading auth.users — done here with the
// service-role client (server-only) so no email address is ever exposed to the browser.
async function resolveEmail(identifier: string): Promise<string | null> {
  if (looksLikeEmail(identifier)) return identifier;
  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .eq("username", identifier)
    .maybeSingle();
  if (!profile?.id) return null;
  const { data } = await admin.auth.admin.getUserById(profile.id as string);
  return data.user?.email ?? null;
}

export async function signInWithUsername(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (formData.get("company")) return { error: "Something went wrong. Please try again." }; // honeypot
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!identifier || !password) return { error: "Enter your username (or email) and password." };

  // Only relative paths are honored, so an attacker can't turn login into an open redirect.
  const nextParamRaw = String(formData.get("next") ?? "");
  const nextPath = nextParamRaw.startsWith("/") && !nextParamRaw.startsWith("//")
    ? nextParamRaw
    : "/account";

  let email: string | null;
  try {
    email = await resolveEmail(identifier);
  } catch {
    return { error: "Login is temporarily unavailable. Please try again shortly." };
  }
  if (!email) return { error: "Incorrect username or password." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "email_not_confirmed" || /confirm/i.test(error.message)) {
      return { needsConfirmation: true };
    }
    return { error: "Incorrect username or password." };
  }
  // Return a success signal instead of redirecting from the server action. The session is
  // created server-side, so the browser Supabase client does not emit an auth-change event.
  // The login page performs a full navigation after this response, ensuring the new cookies
  // are read immediately without requiring the user to refresh manually.
  return { success: true, redirectTo: nextPath };
}

export async function requestPasswordReset(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!looksLikeEmail(email)) return { error: "Enter the email address you signed up with." };

  const store = await headers();
  const host = store.get("x-forwarded-host") ?? store.get("host") ?? "";
  const proto = store.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = getSiteOrigin(host, proto);

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/reset`,
  });
  // Always report success so the form doesn't reveal whether an email is registered.
  if (error) console.warn("Password reset request failed:", error.message);
  return { sent: true };
}
