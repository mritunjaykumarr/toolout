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
  Sparkles,
} from "lucide-react";
import { Button, Card, Input } from "@/components/ui";
import {
  signInAction,
  requestPasswordResetAction,
  type LoginActionResult,
  type ResetActionResult,
} from "@/app/login/actions";
import { SocialAuthButtons } from "./SocialAuthButtons";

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
  const [useEmailForm, setUseEmailForm] = React.useState(false);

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
    if (signInState?.redirectTo) {
      window.location.href = signInState.redirectTo;
    }
  }, [signInState?.redirectTo]);

  return (
    <Card className="w-full max-w-md mx-auto p-6 sm:p-8 bg-slate-900/90 border-slate-800 backdrop-blur-xl shadow-2xl">
      {/* Workspace Role Switcher */}
      <div className="flex rounded-xl bg-slate-950/70 p-1 border border-slate-800 mb-6">
        <button
          type="button"
          onClick={() => setActiveIntent("candidate")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeIntent === "candidate"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Job Seeker
        </button>
        <button
          type="button"
          onClick={() => setActiveIntent("employer")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeIntent === "employer"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Hiring Organization
        </button>
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          {activeIntent === "employer" ? "Employer Desk Sign In" : "Candidate Sign In"}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {activeIntent === "employer"
            ? "Access your recruitment pipeline and applicant resumes"
            : "1-Click apply, manage resumes, and track applications"}
        </p>
      </div>

      {/* Notice / Error Banners */}
      {errorParam && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {errorParam === "invalid_or_expired_link"
              ? "Your sign in link has expired or was already used. Please sign in below."
              : "Authentication was interrupted. Please try again."}
          </span>
        </div>
      )}

      {/* Direct 1-Click Social Sign In */}
      <div className="space-y-4">
        <SocialAuthButtons role={activeIntent} next={nextParam} />

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <div className="relative flex justify-center text-xs">
            <button
              type="button"
              onClick={() => setUseEmailForm(!useEmailForm)}
              className="bg-slate-900 px-3 text-slate-400 hover:text-slate-200 transition-colors"
            >
              {useEmailForm ? "Hide email / password sign in" : "or sign in with email & password"}
            </button>
          </div>
        </div>

        {/* Collapsible Email / Password Form */}
        {useEmailForm && (
          <form action={formAction} className="space-y-4 pt-1">
            {signInState?.error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{signInState.error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Work Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  name="identifier"
                  type="email"
                  required
                  placeholder="name@company.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => setForgotPasswordOpen(!forgotPasswordOpen)}
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-9 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <input type="hidden" name="next" value={nextParam} />

            <Button
              type="submit"
              variant="primary"
              disabled={isPending}
              className="w-full justify-center py-2.5 text-sm font-semibold gap-2"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In with Password
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-6 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          Don&apos;t have an account yet?{" "}
          <Link
            href={`/register?role=${activeIntent}${nextParam ? `&next=${encodeURIComponent(nextParam)}` : ""}`}
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Create {activeIntent === "employer" ? "Employer" : "Candidate"} Account
          </Link>
        </p>
      </div>
    </Card>
  );
}
