import type { User } from "@supabase/supabase-js";

export type UserRole = "candidate" | "employer" | "admin";

export interface UserProfileMetadata {
  username?: string;
  full_name?: string;
  role?: UserRole;
  company_name?: string;
  phone?: string;
  [key: string]: unknown;
}

export interface ResolvedUserAuth {
  user: User;
  role: UserRole;
  username: string;
  fullName: string;
  companyName: string | null;
  employerVerificationStatus?: "pending_verification" | "verified" | "rejected" | null;
}

export interface AuthActionResponse {
  success: boolean;
  error?: string;
  message?: string;
  redirectTo?: string;
  needsEmailConfirmation?: boolean;
}
