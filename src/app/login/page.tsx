"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Command, Eye, EyeOff, Loader2, Mail, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import SocialAuth from "@/components/SocialAuth";
import {
  requestPasswordReset,
  signInWithUsername,
  type LoginState,
  type ResetState,
} from "./actions";

type Mode = "signin" | "signup";
const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  // Read ?next= from the URL without useSearchParams (which would force a Suspense boundary).
  // Only relative paths are honored; the server action re-validates before redirecting.
  const [nextPath, setNextPath] = useState("/account");
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("next");
    // The URL is a browser-only external source; initialize its value after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (raw?.startsWith("/") && !raw.startsWith("//")) setNextPath(raw);
  }, []);

  const [signInState, signInAction, signInPending] = useActionState<LoginState, FormData>(
    signInWithUsername,
    {},
  );
  const [resetState, resetAction, resetPending] = useActionState<ResetState, FormData>(
    requestPasswordReset,
    {},
  );

  // Sign-up uses the browser client so the email-confirmation flow fires from the user's own
  // origin; it stays local state rather than a server action.
  const [signUp, setSignUp] = useState({ username: "", email: "", password: "" });
  const [signUpError, setSignUpError] = useState("");
  const [signUpPending, setSignUpPending] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  // Someone already signed in has no reason to sit on the login screen.
  useEffect(() => {
    if (!loading && user) router.replace(nextPath);
  }, [loading, user, router, nextPath]);

  // signInWithUsername authenticates on the server, so the browser auth provider does not
  // receive an onAuthStateChange event. Navigate from the successful action result so the
  // destination reads the newly written session cookies immediately.
  useEffect(() => {
    if (signInState.success) {
      window.location.replace(signInState.redirectTo ?? nextPath);
    }
  }, [signInState.success, signInState.redirectTo, nextPath]);

  const handleSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setSignUpError("");
    const username = signUp.username.trim();
    if (!usernamePattern.test(username)) {
      setSignUpError("Username must be 3–20 characters: letters, numbers, or underscores.");
      return;
    }
    if (signUp.password.length < 8) {
      setSignUpError("Choose a password with at least 8 characters.");
      return;
    }
    setSignUpPending(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: available, error: rpcError } = await supabase.rpc("username_available", {
        candidate: username,
      });
      // The unique index is the real guard, so a failed pre-check shouldn't block signup.
      if (rpcError) console.warn("username_available check failed:", rpcError.message);
      else if (available === false) {
        setSignUpError("That username is already taken. Try another.");
        setSignUpPending(false);
        return;
      }
      const { error } = await supabase.auth.signUp({
        email: signUp.email.trim(),
        password: signUp.password,
        options: {
          data: { username },
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) {
        setSignUpError(
          /already registered|already exists|already been registered/i.test(error.message)
            ? "An account with that email already exists — try signing in."
            : /database error/i.test(error.message)
              ? "That username may already be taken. Try another."
              : error.message,
        );
        return;
      }
      setConfirmSent(true);
    } catch {
      setSignUpError("Something went wrong creating your account. Please try again.");
    } finally {
      setSignUpPending(false);
    }
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((v) => !v)}
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  return (
    <div className="auth-screen">
      <aside className="auth-brand">
        <Link href="/" className="auth-brand-mark" aria-label="ToolOut home">
          <span className="brand-mark">
            <Command size={20} strokeWidth={2.3} />
          </span>
          <span>
            toolout<span className="brand-dot">.</span>
          </span>
        </Link>
        <div className="auth-brand-copy">
          <span className="label-kicker">YOUR TOOLBOX, EVERYWHERE</span>
          <h1>One account. Every device.</h1>
          <p>
            Save the tools you use most and find them waiting on your phone, your laptop — anywhere
            you sign in.
          </p>
        </div>
        <ul className="auth-brand-points">
          <li>
            <ShieldCheck size={17} /> Your tools still run privately in your browser.
          </li>
          <li>
            <Check size={17} /> Saved &amp; recent tools follow you across devices.
          </li>
          <li>
            <Check size={17} /> Free, forever. No credit card, no clutter.
          </li>
        </ul>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">
          {confirmSent ? (
            <div className="auth-confirm" role="status">
              <span className="auth-confirm-icon">
                <Mail size={26} />
              </span>
              <h2>Check your inbox</h2>
              <p>
                We sent a confirmation link to <strong>{signUp.email.trim()}</strong>. Click it to
                activate your account, then sign in.
              </p>
              <p className="auth-fine">
                Nothing after a minute? Check spam, or{" "}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => {
                    setConfirmSent(false);
                    setMode("signup");
                  }}
                >
                  try again
                </button>
                .
              </p>
              <button
                type="button"
                className="primary-action auth-submit"
                onClick={() => {
                  setConfirmSent(false);
                  setMode("signin");
                }}
              >
                Go to sign in <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <>
              <div className="auth-tabs" role="tablist" aria-label="Sign in or create an account">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signin"}
                  className={mode === "signin" ? "is-active" : ""}
                  onClick={() => {
                    setMode("signin");
                    setForgotOpen(false);
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "signup"}
                  className={mode === "signup" ? "is-active" : ""}
                  onClick={() => {
                    setMode("signup");
                    setForgotOpen(false);
                  }}
                >
                  Create account
                </button>
              </div>
              {mode === "signin" && !forgotOpen && (
                <form action={signInAction} className="auth-form">
                  <h2>Welcome back</h2>
                  <p className="auth-sub">Sign in to reach your saved tools.</p>
                  <SocialAuth next={nextPath} />
                  {signInState.error && (
                    <p className="auth-error" role="alert">
                      {signInState.error}
                    </p>
                  )}
                  {signInState.needsConfirmation && (
                    <p className="auth-notice" role="alert">
                      Please confirm your email first — check your inbox for the link we sent when
                      you signed up.
                    </p>
                  )}
                  <label>
                    Username or email
                    <input name="identifier" autoComplete="username" required />
                  </label>
                  <label>
                    Password
                    <span className="auth-password">
                      <input
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                      />
                      {passwordToggle}
                    </span>
                  </label>
                  {/* Honeypot: real people never fill a hidden field. */}
                  <input
                    type="text"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    className="auth-hp"
                    aria-hidden="true"
                  />
                  <input type="hidden" name="next" value={nextPath} />
                  <button type="submit" className="primary-action auth-submit" disabled={signInPending}>
                    {signInPending ? (
                      <>
                        <Loader2 size={16} className="auth-spin" /> Signing in…
                      </>
                    ) : (
                      <>
                        Sign in <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="auth-link auth-forgot"
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot your password?
                  </button>
                </form>
              )}

              {mode === "signin" &&
                forgotOpen &&
                (resetState.sent ? (
                  <div className="auth-confirm" role="status">
                    <span className="auth-confirm-icon">
                      <Mail size={26} />
                    </span>
                    <h2>Reset link sent</h2>
                    <p>
                      If that email is registered, a password-reset link is on its way. Follow it to
                      choose a new password.
                    </p>
                    <button
                      type="button"
                      className="primary-action auth-submit"
                      onClick={() => setForgotOpen(false)}
                    >
                      Back to sign in <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  <form action={resetAction} className="auth-form">
                    <h2>Reset your password</h2>
                    <p className="auth-sub">Enter your account email and we’ll send a reset link.</p>
                    {resetState.error && (
                      <p className="auth-error" role="alert">
                        {resetState.error}
                      </p>
                    )}
                    <label>
                      Email
                      <input name="email" type="email" autoComplete="email" required />
                    </label>
                    <button type="submit" className="primary-action auth-submit" disabled={resetPending}>
                      {resetPending ? (
                        <>
                          <Loader2 size={16} className="auth-spin" /> Sending…
                        </>
                      ) : (
                        <>
                          Send reset link <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="auth-link auth-forgot"
                      onClick={() => setForgotOpen(false)}
                    >
                      Back to sign in
                    </button>
                  </form>
                ))}

              {mode === "signup" && (
                <form onSubmit={handleSignUp} className="auth-form">
                  <h2>Create your account</h2>
                  <p className="auth-sub">Pick a username — it’s how you’ll sign in.</p>
                  <SocialAuth next={nextPath} />
                  {signUpError && (
                    <p className="auth-error" role="alert">
                      {signUpError}
                    </p>
                  )}
                  <label>
                    Username
                    <input
                      value={signUp.username}
                      onChange={(e) => setSignUp((s) => ({ ...s, username: e.target.value }))}
                      autoComplete="username"
                      required
                      placeholder="3–20 letters, numbers or _"
                    />
                  </label>
                  <label>
                    Email
                    <input
                      value={signUp.email}
                      onChange={(e) => setSignUp((s) => ({ ...s, email: e.target.value }))}
                      type="email"
                      autoComplete="email"
                      required
                    />
                  </label>
                  <label>
                    Password
                    <span className="auth-password">
                      <input
                        value={signUp.password}
                        onChange={(e) => setSignUp((s) => ({ ...s, password: e.target.value }))}
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                      />
                      {passwordToggle}
                    </span>
                  </label>
                  <button type="submit" className="primary-action auth-submit" disabled={signUpPending}>
                    {signUpPending ? (
                      <>
                        <Loader2 size={16} className="auth-spin" /> Creating…
                      </>
                    ) : (
                      <>
                        Create account <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                  <p className="auth-fine">
                    We use your email only to confirm your account and to reset your password.
                  </p>
                </form>
              )}
            </>
          )}
          <p className="auth-foot">
            By continuing you agree to our <Link href="/terms">Terms</Link> and{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
