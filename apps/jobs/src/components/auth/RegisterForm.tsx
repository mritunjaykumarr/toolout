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
  Building,
  User,
  ArrowRight,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button, Card, Input } from "@/components/ui";
import { registerAction, type RegisterActionResult } from "@/app/register/actions";
import { SocialAuthButtons } from "./SocialAuthButtons";

export function RegisterForm() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role");
  const nextParam = searchParams.get("next") || "";

  const [activeRole, setActiveRole] = React.useState<"candidate" | "employer">(
    roleParam === "employer" ? "employer" : "candidate"
  );
  const [showPassword, setShowPassword] = React.useState(false);
  const [useEmailForm, setUseEmailForm] = React.useState(false);

  const [registerState, formAction, isPending] = React.useActionState<
    RegisterActionResult,
    FormData
  >(registerAction, {});

  return (
    <Card className="w-full max-w-md mx-auto p-6 sm:p-8 bg-slate-900/90 border-slate-800 backdrop-blur-xl shadow-2xl">
      {/* Role Selection Tabs */}
      <div className="flex rounded-xl bg-slate-950/70 p-1 border border-slate-800 mb-6">
        <button
          type="button"
          onClick={() => setActiveRole("candidate")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeRole === "candidate"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          I am a Job Seeker
        </button>
        <button
          type="button"
          onClick={() => setActiveRole("employer")}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeRole === "employer"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          I am Hiring
        </button>
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          {activeRole === "employer" ? "Create Employer Account" : "Create Candidate Account"}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {activeRole === "employer"
            ? "Post vacancies and review incoming verified candidate applications"
            : "1-Click apply, AI skill match, and track your applications in real-time"}
        </p>
      </div>

      {/* Direct 1-Click Social Sign Up */}
      <div className="space-y-4">
        <SocialAuthButtons role={activeRole} next={nextParam} />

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
              {useEmailForm ? "Hide email registration" : "or sign up with email & password"}
            </button>
          </div>
        </div>

        {useEmailForm && (
          <form action={formAction} className="space-y-4 pt-1">
            {registerState?.error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{registerState.error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  name="full_name"
                  type="text"
                  required
                  placeholder="John Doe"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {activeRole === "employer" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Company / Organization Name
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    name="company_name"
                    type="text"
                    required
                    placeholder="Acme Corp"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {activeRole === "employer" ? "Corporate Work Email" : "Email Address"}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder={activeRole === "employer" ? "name@company.com" : "you@example.com"}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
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

            <input type="hidden" name="role" value={activeRole} />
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
                  Creating Account...
                </>
              ) : (
                <>
                  Complete Registration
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
          Already have an account?{" "}
          <Link
            href={`/login?role=${activeRole}${nextParam ? `&next=${encodeURIComponent(nextParam)}` : ""}`}
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Sign In
          </Link>
        </p>
      </div>
    </Card>
  );
}
