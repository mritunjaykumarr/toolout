"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Command, Eye, EyeOff, Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  // Arriving from the reset email, /auth/confirm has already exchanged the token for a
  // recovery session — so updateUser() below is authorised to set a new password.
  useEffect(() => {
    const loadRecoverySession = async () => {
      const supabase = getSupabaseBrowserClient();
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          setError("This reset link has expired or has already been used.");
          setReady(true);
          return;
        }
        // Do not leave the single-use credential in browser history.
        window.history.replaceState({}, "", "/auth/reset");
      }
      const { data } = await supabase.auth.getSession();
      setHasSession(!!data.session);
      setReady(true);
    };
    void loadRecoverySession();
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    setPending(true);
    const { error: updateError } = await getSupabaseBrowserClient().auth.updateUser({ password });
    setPending(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.replace("/account"), 1200);
  };

  return (
    <div className="auth-solo">
      <div className="auth-card">
        <Link href="/" className="auth-brand-mark auth-brand-mark--center" aria-label="ToolOut home">
          <span className="brand-mark">
            <Command size={20} strokeWidth={2.3} />
          </span>
          <span>
            toolout<span className="brand-dot">.</span>
          </span>
        </Link>
        {done ? (
          <div className="auth-confirm" role="status">
            <span className="auth-confirm-icon">
              <Check size={26} />
            </span>
            <h2>Password updated</h2>
            <p>Taking you to your account…</p>
          </div>
        ) : ready && !hasSession ? (
          <div className="auth-confirm">
            <h2>This link has expired</h2>
            <p>Reset links can only be used once and time out quickly. Request a fresh one from the sign-in page.</p>
            <Link href="/login" className="primary-action auth-submit">
              Back to sign in <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="auth-form">
            <h2>Set a new password</h2>
            <p className="auth-sub">Choose a strong password you don’t use elsewhere.</p>
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <label>
              New password
              <span className="auth-password">
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>
            <button type="submit" className="primary-action auth-submit" disabled={pending || !ready}>
              {pending ? (
                <>
                  <Loader2 size={16} className="auth-spin" /> Saving…
                </>
              ) : (
                <>
                  Update password <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
