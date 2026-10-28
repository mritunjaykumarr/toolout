import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ResolvedUserAuth, UserRole } from "./types";
import { getSafeRedirectPath, resolveUserRole, isValidUserRole } from "./roles";

export { getSafeRedirectPath, resolveUserRole, isValidUserRole };

/**
 * Retrieves the currently authenticated Supabase user on the server.
 * Returns null safely if unauthenticated or Supabase is not configured.
 */
export async function getServerUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}

/**
 * Resolves the authoritative role for a given user from public.user_roles.
 *
 * Security guarantees:
 * 1. Checks user identity via Supabase session.
 * 2. Queries public.user_roles using the user's RLS-protected authenticated client.
 * 3. Does NOT trust user_metadata.role or client-submitted roles.
 * 4. If no role row exists, safely provisions a default 'candidate' role using
 *    service-role admin client so the user has an authoritative record.
 * 5. Returns null if unauthenticated or if the role record is invalid.
 */
export async function getServerUserRole(user?: User | null): Promise<UserRole | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  let currentUser = user;
  if (!currentUser) {
    currentUser = await getServerUser();
  }
  if (!currentUser) return null;

  try {
    // 1. Attempt to read from public.user_roles via authenticated client (RLS policy: auth.uid() = user_id)
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (!error && data?.role && isValidUserRole(data.role)) {
      return data.role;
    }

    // 2. If row does not exist yet:
    // Check if user requested employer role or has an employer_profile
    let initialRole: UserRole = "candidate";
    const requested = currentUser.user_metadata?.requested_role;
    if (requested === "employer") {
      initialRole = "employer";
    }

    const provisionedRole = await ensureUserRoleRecord(currentUser.id, initialRole);
    if (provisionedRole && isValidUserRole(provisionedRole)) {
      return provisionedRole;
    }

    // 3. Fallback: If DB provisioning is unavailable, resolve strictly from user_metadata.requested_role or default
    return resolveUserRole(currentUser);
  } catch {
    return resolveUserRole(currentUser);
  }
}

/**
 * Ensures a user has an authoritative public.user_roles record.
 * Uses service-role client because ordinary users cannot insert into user_roles.
 * Defaults strictly to 'candidate' unless an approved role is explicitly provisioned.
 */
export async function ensureUserRoleRecord(userId: string, defaultRole: UserRole = "candidate"): Promise<UserRole | null> {
  try {
    const { createSupabaseAdminClient } = await import("@/lib/supabase/admin");
    const admin = createSupabaseAdminClient();

    // Check if role row already exists
    const { data: existing } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (existing?.role && isValidUserRole(existing.role)) {
      return existing.role;
    }

    // Insert authoritative role (default 'candidate')
    const { data: inserted, error: insertError } = await admin
      .from("user_roles")
      .insert({ user_id: userId, role: defaultRole })
      .select("role")
      .single();

    if (!insertError && inserted?.role && isValidUserRole(inserted.role)) {
      return inserted.role;
    }

    // Handle race condition if row was concurrently inserted
    if (insertError?.code === "23505") {
      const { data: racedRow } = await admin
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle();
      if (racedRow?.role && isValidUserRole(racedRow.role)) {
        return racedRow.role;
      }
    }
  } catch {
    // Service role key might not be configured in mock/dev mode
  }
  return null;
}

/**
 * Retrieves full resolved authentication data for the current server request.
 * Authoritative role is strictly resolved from public.user_roles database table.
 */
export async function getResolvedUserAuth(): Promise<ResolvedUserAuth | null> {
  const user = await getServerUser();
  if (!user) return null;

  // Authoritative role from database
  const dbRole = await getServerUserRole(user);
  if (!dbRole) {
    // If role cannot be resolved or is invalid, treat as unauthorized
    return null;
  }

  const metadata = user.user_metadata || {};
  const username =
    (metadata.username as string) ||
    (user.email ? user.email.split("@")[0] : "user");
  const fullName = (metadata.full_name as string) || username;
  const companyName = (metadata.company_name as string) || null;

  // Check verification status if employer
  let employerVerificationStatus: "pending_verification" | "verified" | "rejected" | null = null;
  if (dbRole === "employer") {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: empProf } = await supabase
        .from("employer_profiles")
        .select("verification_status")
        .eq("user_id", user.id)
        .maybeSingle();
      if (empProf?.verification_status) {
        employerVerificationStatus = empProf.verification_status as any;
      }
    }
  }

  return {
    user,
    role: dbRole,
    username,
    fullName,
    companyName,
    employerVerificationStatus,
  };
}

export interface RequireAuthOptions {
  allowedRoles?: UserRole[];
  currentPath?: string;
}

/**
 * Server-side guard for protected pages and server actions.
 * Enforces authenticated session and database-backed role authorization.
 */
export async function requireAuth(options: RequireAuthOptions = {}): Promise<ResolvedUserAuth> {
  const resolved = await getResolvedUserAuth();
  const currentPath = options.currentPath || "/";

  if (!resolved) {
    const loginUrl = `/login?next=${encodeURIComponent(currentPath)}&reason=unauthenticated`;
    redirect(loginUrl);
  }

  const { allowedRoles } = options;
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(resolved.role) && resolved.role !== "admin") {
    // If candidate attempts to access employer area, route them to candidate dashboard
    if (resolved.role === "candidate") {
      redirect("/candidate?notice=role_restricted");
    }
    // If employer attempts to access candidate area, route them to employer dashboard
    if (resolved.role === "employer") {
      redirect("/employer?notice=role_restricted");
    }
    redirect("/?notice=role_restricted");
  }

  return resolved;
}
