"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Mail,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Button, Card, Input } from "@/components/ui";
import {
  signInAction,
  requestPasswordResetAction,
  type LoginActionResult,
  type ResetActionResult,
} from "@/app/login/actions";

export function LoginForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") || "";
  const roleParam = searchParams.get("role") || (nextParam.startsWith("/employer") ? "employer" : "candidate");
  const reasonParam = searchParams.get("reason");
  const noticeParam = searchParams.get("notice");
  const errorParam = searchParams.get("error");

  const [activeIntent, setActiveIntent] = React.useState<"candidate" | "employer">(
    roleParam === "employer" ? "employer" : "candidate"
  );
  const [showPassword, setShowPassword] = React.useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = React.useState(false);

  const [signInState, formAction, isPending] = React.useActionState<
    LoginActionResult,
    FormData
  >(signInAction, {});

  const [resetState, resetAction, isResetPending] = React.useActionState<
    ResetActionResult,
    FormData
  >(requestPasswordResetAction, {});

  // Redirect on successful sign in
  React.useEffect(() => {
    if (signInState.success && signInState.redirectTo) {
      window.location.replace(signInState.redirectTo);
    }
  }, [signInState.success, signInState.redirectTo]);

  return (
    <Card className="p-6 sm:p-8 shadow-xl border-slate-200/80 dark:border-slate-800">
      <div className="text-center space-y-2 mb-6">
        <div className={`inline-flex p-3 rounded-full mb-1 ${
          activeIntent === "employer"
            ? "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400"
            : "bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400"
        }`}>
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {activeIntent === "employer" ? "Employer Sign In" : "Candidate Sign In"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {activeIntent === "employer"
            ? "Sign in to access your Company Hiring Desk & Applicant Management."
            : "Sign in to access your Candidate Workspace, Resumes & Job Tracking."}
        </p>
      </div>

      {/* Account Intent Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveIntent("candidate")}
          className={`py-2 px-3 text-xs font-bold rounded-lg transition-all ${
            activeIntent === "candidate"
              ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          Job Seeker
        </button>
        <button
          type="button"
          onClick={() => setActiveIntent("employer")}
          className={`py-2 px-3 text-xs font-bold rounded-lg transition-all ${
            activeIntent === "employer"
              ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
          }`}
        >
          Hiring Organization
        </button>
      </div>

      {/* URL Banner Notices */}
      {noticeParam === "signed_out" && (
        <div className="mb-5 p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span>You have been safely signed out.</span>
        </div>
      )}

      {noticeParam === "password_updated" && (
        <div className="mb-5 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span>Your password has been updated. Please sign in with your new credentials.</span>
        </div>
      )}

      {reasonParam === "unauthenticated" && (
        <div className="mb-5 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>Please sign in to access that protected workspace.</span>
        </div>
      )}

      {errorParam === "invalid_or_expired_link" && (
        <div className="mb-5 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>That confirmation or recovery link has expired or is invalid.</span>
        </div>
      )}

      {/* Action Errors */}
      {signInState.error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Sign in failed</p>
            <p>{signInState.error}</p>
          </div>
        </div>
      )}

      {signInState.needsConfirmation && (
        <div className="mb-5 p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2.5">
          <Mail className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Confirmation Required</p>
            <p>Please check your email inbox and click the verification link to activate your account.</p>
          </div>
        </div>
      )}

      {/* Forgot Password Reset Form */}
      {forgotPasswordOpen ? (
        <div className="space-y-4 pt-2">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200 dark:border-slate-700 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-blue-600" />
              Reset Your Password
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter the email address tied to your ToolOut account. We will send a secure link to reset your password.
            </p>

            {resetState.sent ? (
              <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>If registered, check your inbox for password reset instructions.</span>
              </div>
            ) : (
              <form action={resetAction} className="space-y-3">
                <Input
                  id="reset-email"
                  name="email"
                  type="email"
                  label="Registered Email"
                  placeholder="name@example.com"
                  required
                />
                {resetState.error && (
                  <p className="text-xs text-red-600 dark:text-red-400">{resetState.error}</p>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <Button type="submit" size="sm" disabled={isResetPending} className="w-full">
                    {isResetPending ? "Sending..." : "Send Reset Link"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setForgotPasswordOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setForgotPasswordOpen(false)}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Back to sign in form
            </button>
          </div>
        </div>
      ) : (
        /* Standard Sign-In Form */
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="next" value={nextParam} />

          {/* Honeypot */}
          <div style={{ display: "none" }} aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <Input
            id="identifier"
            name="identifier"
            type="text"
            label="Email Address or Username"
            placeholder="candidate@example.com"
            required
            autoComplete="username"
          />

          <div className="space-y-1">
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
              <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => setForgotPasswordOpen(true)}
              className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
            >
              Forgot password?
            </button>
          </div>

          <Button type="submit" disabled={isPending} className="w-full mt-4">
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing In...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                Sign In
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </Button>
        </form>
      )}

      {/* Form Footer */}
      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2.5">
        <p>
          Don&apos;t have an account yet?{" "}
          <Link
            href={
              activeIntent === "employer"
                ? "/register?role=employer"
                : nextParam
                ? `/register?next=${encodeURIComponent(nextParam)}`
                : "/register"
            }
            className={`font-semibold hover:underline ${
              activeIntent === "employer"
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-blue-600 dark:text-blue-400"
            }`}
          >
            {activeIntent === "employer" ? "Register as an Employer" : "Create Candidate Account"}
          </Link>
        </p>
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Unified identity with server-enforced role isolation</span>
        </p>
      </div>
    </Card>
  );
}
