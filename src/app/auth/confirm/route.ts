import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Landing point for the link in the confirmation / password-reset email. The Supabase email
// templates must be pointed here (see supabase/setup.sql):
//   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type={{ .Type }}&next=/account
// verifyOtp exchanges the token for a session and sets the auth cookies on the redirect.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const code = searchParams.get("code");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/account";
  const provider = searchParams.get("provider");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  const createSuccessRedirect = () => {
    const res = NextResponse.redirect(new URL(safeNext, origin));
    if (provider) {
      res.cookies.set("toolout_active_auth_provider", provider, {
        path: "/",
        maxAge: 31536000,
        sameSite: "lax",
      });
    }
    return res;
  };

  const supabase = await createSupabaseServerClient();
  if (code) {
    // Supabase's standard ConfirmationURL uses PKCE and appends a one-time code.
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return createSuccessRedirect();
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return createSuccessRedirect();
  }
  return NextResponse.redirect(new URL("/login?error=link", origin));
}
