import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/auth/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const code = searchParams.get("code");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next");

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL("/login?error=auth_unavailable", origin));
  }

  let exchangeSuccess = false;

  if (code) {
    // PKCE flow code exchange
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) exchangeSuccess = true;
  } else if (tokenHash && type) {
    // Token hash OTP verification
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) exchangeSuccess = true;
  }

  if (exchangeSuccess) {
    // If the exchange succeeded, resolve role to pick the optimal destination
    let defaultDest = "/candidate";
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { getServerUserRole } = await import("@/lib/auth/server");
        const role = await getServerUserRole(user);
        defaultDest = role === "employer" ? "/employer" : "/candidate";
      }
    } catch {
      // safe fallback
    }

    const safeDestination = getSafeRedirectPath(rawNext, defaultDest);
    return NextResponse.redirect(new URL(safeDestination, origin));
  }

  return NextResponse.redirect(new URL("/login?error=invalid_or_expired_link", origin));
}
