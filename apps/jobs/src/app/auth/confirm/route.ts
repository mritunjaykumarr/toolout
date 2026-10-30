import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSafeRedirectPath } from "@/lib/auth/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const code = searchParams.get("code");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next");
  const requestedRole = searchParams.get("role") || "candidate";

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL("/login?error=auth_unavailable", origin));
  }

  let exchangeSuccess = false;

  if (code) {
    // PKCE code exchange (handles both Social OAuth and email links)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) exchangeSuccess = true;
  } else if (tokenHash && type) {
    // Token hash OTP verification
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) exchangeSuccess = true;
  }

  if (exchangeSuccess) {
    let defaultDest = requestedRole === "employer" ? "/employer" : "/candidate";

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        // Authoritative role lookup
        const { getServerUserRole } = await import("@/lib/auth/server");
        let role = await getServerUserRole(user);

        // If newly registered via OAuth and no role row exists yet, provision the requested role
        if (!role) {
          try {
            const admin = createSupabaseAdminClient();
            const assignedRole = requestedRole === "employer" ? "employer" : "candidate";

            await admin.from("user_roles").upsert(
              {
                user_id: user.id,
                role: assignedRole,
              },
              { onConflict: "user_id" }
            );

            // Also ensure candidate_profile or employer_profile exists
            if (assignedRole === "candidate") {
              await admin.from("candidate_profiles").upsert(
                {
                  user_id: user.id,
                  full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Candidate",
                },
                { onConflict: "user_id" }
              );
            } else if (assignedRole === "employer") {
              await admin.from("employer_profiles").upsert(
                {
                  user_id: user.id,
                  company_name: user.user_metadata?.company_name || "My Organization",
                  work_email: user.email || "",
                  verification_status: "pending",
                },
                { onConflict: "user_id" }
              );
            }

            role = assignedRole;
          } catch (provisionErr) {
            console.error("[OAuth Provisioning] Failed to create role profile:", provisionErr);
          }
        }

        defaultDest = role === "employer" ? "/employer" : "/candidate";
      }
    } catch (e) {
      console.error("[Auth Confirm Error]", e);
    }

    const safeDestination = getSafeRedirectPath(rawNext, defaultDest);
    return NextResponse.redirect(new URL(safeDestination, origin));
  }

  return NextResponse.redirect(new URL("/login?error=invalid_or_expired_link", origin));
}
