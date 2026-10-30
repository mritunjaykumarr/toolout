import type { User } from "@supabase/supabase-js";
import type { UserRole } from "./types";

/**
 * Sanitizes and validates a redirect path to prevent open redirect vulnerabilities.
 * Only allows relative internal paths starting with a single forward slash.
 * Safe for both Client and Server environments.
 */
export function getSafeRedirectPath(rawPath?: string | null, fallback = "/"): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("\\") &&
    !trimmed.includes("://")
  ) {
    return trimmed;
  }
  return fallback;
}

export function isValidUserRole(role: unknown): role is UserRole {
  return role === "candidate" || role === "employer" || role === "admin";
}

/**
 * Resolves the role for a user fallback or untrusted metadata display only.
 * IMPORTANT: Authorization MUST use getServerUserRole() from @/lib/auth/server,
 * which queries the authoritative public.user_roles database table.
 */
export function resolveUserRole(user: User): UserRole {
  const metadataRole = (user.user_metadata?.role || user.app_metadata?.role) as unknown;

  if (isValidUserRole(metadataRole)) {
    return metadataRole;
  }

  // Check requested_role if role is missing
  const requestedRole = user.user_metadata?.requested_role as unknown;
  if (isValidUserRole(requestedRole)) {
    return requestedRole;
  }

  return "candidate";
}


