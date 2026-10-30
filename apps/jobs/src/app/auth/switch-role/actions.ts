"use server";

import { getServerUser } from "@/lib/auth/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export interface SwitchRoleResult {
  success: boolean;
  error?: string;
  redirectTo?: string;
}

/**
 * Allows a user to switch their active role between 'candidate' and 'employer'.
 * Server-enforced: updates public.user_roles and ensures the target profile table exists.
 */
export async function switchActiveRoleAction(targetRole: "candidate" | "employer"): Promise<SwitchRoleResult> {
  const user = await getServerUser();
  if (!user) {
    return { success: false, error: "You must be signed in to switch workspaces." };
  }

  try {
    const admin = createSupabaseAdminClient();

    // 1. Update authoritative role in public.user_roles
    const { error: roleError } = await admin.from("user_roles").upsert(
      {
        user_id: user.id,
        role: targetRole,
      },
      { onConflict: "user_id" }
    );

    if (roleError) {
      console.error("[Role Switch] Failed to update user_roles:", roleError);
      return { success: false, error: roleError.message };
    }

    // 2. Ensure destination profile exists
    if (targetRole === "candidate") {
      await admin.from("candidate_profiles").upsert(
        {
          user_id: user.id,
          full_name: (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Candidate",
        },
        { onConflict: "user_id" }
      );
    } else if (targetRole === "employer") {
      await admin.from("employer_profiles").upsert(
        {
          user_id: user.id,
          company_name: (user.user_metadata?.company_name as string) || "My Organization",
          work_email: user.email || "",
          verification_status: "pending_verification",
        },
        { onConflict: "user_id" }
      );
    }

    // 3. Invalidate caches across layouts and dashboards
    revalidatePath("/", "layout");
    revalidatePath("/candidate");
    revalidatePath("/employer");

    return {
      success: true,
      redirectTo: targetRole === "candidate" ? "/candidate" : "/employer",
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[Role Switch] Error:", msg);
    return { success: false, error: msg };
  }
}

