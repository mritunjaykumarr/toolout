"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  UserPlus,
  Building2,
  User,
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
import { registerAction, type RegisterActionResult } from "@/app/register/actions";
import type { UserRole } from "@/lib/auth/types";

export function RegisterForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") || "";
  const roleParam = searchParams.get("role");

  const [selectedRole, setSelectedRole] = React.useState<UserRole>(
    roleParam === "employer" ? "employer" : "candidate"
  );
  const [showPassword, setShowPassword] = React.useState(false);

  const [state, formAction, isPending] = React.useActionState<
    RegisterActionResult,
    FormData
  >(registerAction, {});

  // If registration succeeded with immediate session, redirect to destination
  React.useEffect(() => {
    if (state.success && !state.requiresConfirmation && state.redirectTo) {
      window.location.replace(state.redirectTo);
    }
  }, [state.success, state.requiresConfirmation, state.redirectTo]);

  return (
    <Card className="p-6 sm:p-8 shadow-xl border-slate-200/80 dark:border-slate-800">
      <div className="text-center space-y-2 mb-6">
        <div className={`inline-flex p-3 rounded-full mb-1 ${
          selectedRole === "employer"
            ? "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400"
            : "bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400"
        }`}>
          {selectedRole === "employer" ? (
            <Building2 className="w-6 h-6" />
          ) : (
            <UserPlus className="w-6 h-6" />
          )}
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {selectedRole === "employer" ? "Register as an Employer" : "Create Candidate Account"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {selectedRole === "employer"
            ? "Create your organization profile to post jobs and review verified applicants."
            : "Join thousands of job seekers with 1-click apply and resume tracking."}
        </p>
      </div>

      {state.error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Registration Issue</p>
            <p>{state.error}</p>
          </div>
        </div>
      )}

      {/* Confirmation Sent State */}
      {state.success && state.requiresConfirmation ? (
        <div className="p-6 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="inline-flex p-4 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300">
            <Mail className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Check Your Email Inbox
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              We sent an account activation link to{" "}
              <strong className="text-blue-600 dark:text-blue-400">{state.email}</strong>.
            </p>
          </div>
          <div className="p-3 bg-white dark:bg-slate-900 rounded-lg text-xs text-slate-500 dark:text-slate-400 text-left space-y-1">
            <p className="font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              What to do next:
            </p>
            <p>1. Open your email and click the confirmation link.</p>
            <p>2. You will be automatically directed to your new workspace.</p>
            <p>3. Check your Spam folder if the link does not appear within 2 minutes.</p>
          </div>
          <div className="pt-2">
            <Link href="/login">
              <Button variant="outline" size="sm" className="w-full">
                Go to Sign In
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        /* Registration Form */
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="role" value={selectedRole} />
          <input type="hidden" name="next" value={nextParam} />

          {/* Honeypot field */}
          <div style={{ display: "none" }} aria-hidden="true">
            <input type="text" name="phone_secondary" tabIndex={-1} autoComplete="off" />
          </div>

          {/* Role Selection Tabs */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              I want to:
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedRole("candidate")}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  selectedRole === "candidate"
                    ? "border-blue-600 bg-blue-50/70 text-blue-950 dark:bg-blue-950/50 dark:border-blue-500 dark:text-blue-100 ring-2 ring-blue-500/20"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg ${
                    selectedRole === "candidate"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Find a Job</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Candidate Profile
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole("employer")}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  selectedRole === "employer"
                    ? "border-indigo-600 bg-indigo-50/70 text-indigo-950 dark:bg-indigo-950/50 dark:border-indigo-500 dark:text-indigo-100 ring-2 ring-indigo-500/20"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400"
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg ${
                    selectedRole === "employer"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Hire Talent</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    Employer Hiring Desk
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <Input
            id="fullName"
            name="fullName"
            label="Full Name"
            placeholder={selectedRole === "employer" ? "Sarah Jenkins (Recruiter)" : "Alex Morgan"}
            required
            autoComplete="name"
          />

          {selectedRole === "employer" && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <Input
                id="companyName"
                name="companyName"
                label="Company / Organization Name"
                placeholder="Acme Technologies Inc."
                required
                autoComplete="organization"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  id="companyWebsite"
                  name="companyWebsite"
                  label="Official Website"
                  placeholder="https://company.com"
                  autoComplete="url"
                />
                <Input
                  id="jobTitle"
                  name="jobTitle"
                  label="Your Designation / Role"
                  placeholder="HR Director / Talent Lead"
                />
              </div>
            </div>
          )}

          <Input
            id="email"
            name="email"
            type="email"
            label={selectedRole === "employer" ? "Official Business Email (No consumer webmail)" : "Email Address"}
            placeholder={selectedRole === "employer" ? "talent@company.com" : "alex@example.com"}
            required
            autoComplete="email"
          />

          <div className="space-y-1">
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                placeholder="Minimum 8 characters"
                required
                autoComplete="new-password"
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
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Must be at least 8 characters long.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
            <span>
              {selectedRole === "candidate"
                ? "Candidate profiles feature 1-click applications, private resume management, and application timeline tracking."
                : "Employer accounts feature verified vacancies, applicant review pipeline, and direct recruitment communication."}
            </span>
          </div>

          <Button type="submit" disabled={isPending} className="w-full mt-2">
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating {selectedRole === "employer" ? "Employer" : "Candidate"} Account...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                Register as {selectedRole === "employer" ? "Employer" : "Candidate"}
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </Button>
        </form>
      )}

      {/* Form Footer */}
      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2.5">
        <p>
          Already registered?{" "}
          <Link
            href={nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : "/login"}
            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Sign In
          </Link>
        </p>
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Unified authentication across the ToolOut ecosystem</span>
        </p>
      </div>
    </Card>
  );
}
