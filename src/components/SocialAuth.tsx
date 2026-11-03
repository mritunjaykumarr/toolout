"use client";

import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";
import { checkOAuthProviderAction } from "@/app/actions/oauth";

interface SocialAuthProps {
  next?: string;
}

type OAuthProvider = "google" | "github" | "x" | "linkedin_oidc" | "facebook";

const PROVIDER_NAMES: Record<OAuthProvider, string> = {
  google: "Google",
  github: "GitHub",
  x: "X (Twitter)",
  linkedin_oidc: "LinkedIn",
  facebook: "Facebook",
};

export default function SocialAuth({ next = "/account" }: SocialAuthProps) {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOAuth = async (provider: OAuthProvider) => {
    try {
      setLoadingProvider(provider);
      setErrorMsg(null);

      const norm =
        provider === "linkedin_oidc"
          ? "linkedin"
          : provider === "x"
          ? "x"
          : provider;

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("toolout_active_auth_provider", norm);
          document.cookie = `toolout_active_auth_provider=${norm}; path=/; max-age=31536000; SameSite=Lax`;
        } catch {
          // ignore
        }
      }

      const supabase = getSupabaseBrowserClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "https://www.toolout.online";
      const redirectTo = `${origin}/auth/confirm?provider=${encodeURIComponent(norm)}&next=${encodeURIComponent(next)}`;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider as any,
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: provider === "google" ? {
            access_type: "offline",
            prompt: "consent",
          } : undefined,
        },
      });

      if (error) {
        // Fallback for legacy LinkedIn provider configuration if needed
        if (provider === "linkedin_oidc" && error.message?.toLowerCase().includes("provider")) {
          const { data: fallbackData, error: fallbackError } = await supabase.auth.signInWithOAuth({
            provider: "linkedin" as any,
            options: { redirectTo, skipBrowserRedirect: true },
          });

          if (fallbackError) {
            setErrorMsg(fallbackError.message);
            setLoadingProvider(null);
            return;
          }

          if (fallbackData?.url) {
            const check = await checkOAuthProviderAction(fallbackData.url, "LinkedIn");
            if (!check.ok) {
              setErrorMsg(check.error || "LinkedIn authentication is not enabled.");
              setLoadingProvider(null);
              return;
            }
            window.location.assign(fallbackData.url);
            return;
          }
        }

        // Fallback for Twitter (OAuth 1.0 vs 2.0)
        if (provider === "x" && error.message?.toLowerCase().includes("provider")) {
          const { data: fbData, error: fbErr } = await supabase.auth.signInWithOAuth({
            provider: "twitter" as any,
            options: { redirectTo, skipBrowserRedirect: true },
          });

          if (fbErr) {
            setErrorMsg(fbErr.message);
            setLoadingProvider(null);
            return;
          }

          if (fbData?.url) {
            const check = await checkOAuthProviderAction(fbData.url, "X (Twitter)");
            if (!check.ok) {
              setErrorMsg(check.error || "X (Twitter) authentication is not enabled.");
              setLoadingProvider(null);
              return;
            }
            window.location.assign(fbData.url);
            return;
          }
        }

        setErrorMsg(error.message);
        setLoadingProvider(null);
        return;
      }

      if (data?.url) {
        // Pre-flight check to prevent raw JSON {"code":400,"error_code":"validation_failed"}
        const check = await checkOAuthProviderAction(data.url, PROVIDER_NAMES[provider] || provider);
        if (!check.ok) {
          setErrorMsg(check.error || `${PROVIDER_NAMES[provider]} is not enabled in Supabase.`);
          setLoadingProvider(null);
          return;
        }

        // Safe to navigate
        window.location.assign(data.url);
      } else {
        setErrorMsg("Failed to initiate authentication session.");
        setLoadingProvider(null);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Authentication failed");
      setLoadingProvider(null);
    }
  };

  return (
    <div className="social-auth-container">
      {errorMsg && (
        <div className="auth-error mb-3" role="alert">
          {errorMsg}
        </div>
      )}

      <div className="social-auth-creative-layout">
        {/* Featured Primary Google Button */}
        <button
          type="button"
          onClick={() => handleOAuth("google")}
          disabled={loadingProvider !== null}
          className="social-auth-btn social-auth-btn--google"
          title="Continue with Google"
        >
          {loadingProvider === "google" ? (
            <Loader2 size={18} className="auth-spin" />
          ) : (
            <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          <span>Continue with Google</span>
        </button>

        {/* 4 Secondary Social Providers in a balanced grid */}
        <div className="social-auth-secondary-row">
          {/* GitHub */}
          <button
            type="button"
            onClick={() => handleOAuth("github")}
            disabled={loadingProvider !== null}
            className="social-auth-btn social-auth-btn--secondary social-auth-btn--github"
            title="Continue with GitHub"
          >
            {loadingProvider === "github" ? (
              <Loader2 size={16} className="auth-spin" />
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
            )}
            <span>GitHub</span>
          </button>

          {/* LinkedIn */}
          <button
            type="button"
            onClick={() => handleOAuth("linkedin_oidc")}
            disabled={loadingProvider !== null}
            className="social-auth-btn social-auth-btn--secondary social-auth-btn--linkedin"
            title="Continue with LinkedIn"
          >
            {loadingProvider === "linkedin_oidc" ? (
              <Loader2 size={16} className="auth-spin" />
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#0A66C2" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14z" />
                <path fill="#FFF" d="M8.5 19H6.1V10.9h2.4V19zM7.3 9.8c-.8 0-1.4-.6-1.4-1.4s.6-1.4 1.4-1.4 1.4.6 1.4 1.4-.6 1.4-1.4 1.4zm10.7 9.2h-2.4v-4c0-1-.4-1.6-1.3-1.6-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.8v3.8h-2.4s.03-7.3 0-8.1h2.4v1.1c.3-.5 1-1.2 2.3-1.2 1.7 0 3 1.1 3 3.5V19z" />
              </svg>
            )}
            <span>LinkedIn</span>
          </button>

          {/* Facebook */}
          <button
            type="button"
            onClick={() => handleOAuth("facebook")}
            disabled={loadingProvider !== null}
            className="social-auth-btn social-auth-btn--secondary social-auth-btn--facebook"
            title="Continue with Facebook"
          >
            {loadingProvider === "facebook" ? (
              <Loader2 size={16} className="auth-spin" />
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                <path fill="#FFF" d="M16.671 15.463l.532-3.47h-3.328V9.743c0-.949.465-1.874 1.956-1.874h1.533V4.916s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.663H7.078v3.47h3.067v8.385c.613.097 1.24.148 1.878.148.638 0 1.265-.051 1.878-.148v-8.385h2.77z" />
              </svg>
            )}
            <span>Facebook</span>
          </button>

          {/* X */}
          <button
            type="button"
            onClick={() => handleOAuth("x")}
            disabled={loadingProvider !== null}
            className="social-auth-btn social-auth-btn--secondary social-auth-btn--x"
            title="Continue with X"
          >
            {loadingProvider === "x" ? (
              <Loader2 size={16} className="auth-spin" />
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            )}
            <span>X</span>
          </button>
        </div>
      </div>

      <div className="social-auth-divider">
        <span>or continue with email</span>
      </div>
    </div>
  );
}
