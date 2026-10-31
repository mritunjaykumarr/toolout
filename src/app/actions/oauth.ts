"use server";

export interface VerifyOAuthResult {
  ok: boolean;
  redirectUrl?: string;
  error?: string;
}

/**
 * Validates that an OAuth provider is actively enabled in Supabase before redirecting.
 * Prevents raw {"code":400,"msg":"Unsupported provider: provider is not enabled"} screens.
 */
export async function checkOAuthProviderAction(
  authUrl: string,
  providerDisplayName: string
): Promise<VerifyOAuthResult> {
  try {
    const res = await fetch(authUrl, { redirect: "manual", cache: "no-store" });

    // 302/303 redirect indicates provider is valid and configured
    if (res.status === 302 || res.status === 303 || res.status === 307 || res.status === 308) {
      const location = res.headers.get("location");
      if (location === "/" || location === "" || !location) {
        return {
          ok: false,
          error: `${providerDisplayName} configuration returned an invalid redirect. Please verify your OAuth 2.0 Client credentials.`,
        };
      }
      return { ok: true, redirectUrl: authUrl };
    }

    // 400 validation_failed indicates provider is disabled in Supabase
    if (res.status === 400) {
      const data = await res.json().catch(() => null);
      if (data?.msg?.includes("not enabled") || data?.error_code === "validation_failed") {
        return {
          ok: false,
          error: `${providerDisplayName} sign-in is not enabled in your Supabase dashboard yet. Please enable ${providerDisplayName} under Authentication > Providers.`,
        };
      }
      return {
        ok: false,
        error: data?.msg || `${providerDisplayName} authorization failed. Please try again.`,
      };
    }

    return { ok: true, redirectUrl: authUrl };
  } catch {
    // If check fails for network reasons, allow normal browser redirect
    return { ok: true, redirectUrl: authUrl };
  }
}
