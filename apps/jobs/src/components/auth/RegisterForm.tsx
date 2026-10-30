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
  Globe,
  Briefcase,
  MapPin,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Check,
} from "lucide-react";
import { Button, Card } from "@/components/ui";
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

  const [registerState, formAction, isPending] = React.useActionState<
    RegisterActionResult,
    FormData
  >(registerAction, {});

  // Redirect on immediate successful session creation
  React.useEffect(() => {
    if (registerState?.success && registerState.redirectTo) {
      window.location.href = registerState.redirectTo;
    }
  }, [registerState]);

  // If email verification was required and sent
  if (registerState?.requiresConfirmation) {
    return (
      <Card className="w-full max-w-lg mx-auto p-8 bg-slate-900/90 border-slate-800 backdrop-blur-xl shadow-2xl text-center space-y-5">
        <div className="w-14 h-14 bg-blue-600/10 border border-blue-500/30 text-blue-400 rounded-2xl flex items-center justify-center mx-auto">
          <Mail className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-white">Check Your Email</h2>
        <p className="text-sm text-slate-300">
          We sent an account activation link to{" "}
          <strong className="text-blue-400">{registerState.email}</strong>.
        </p>
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-left text-slate-400 space-y-2">
          <p className="font-semibold text-slate-200">Next Steps:</p>
          <p>1. Open the email in your inbox and click the verification link.</p>
          <p>2. Your account will automatically activate and open your workspace.</p>
          <p>3. If you do not see it in 2 minutes, check your Spam / Updates folder.</p>
        </div>
        <Link href={`/login?role=${activeRole}`}>
          <Button variant="secondary" className="w-full justify-center">
            Go to Sign In
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg mx-auto p-6 sm:p-8 bg-slate-900/90 border-slate-800 backdrop-blur-xl shadow-2xl">
      {/* Role Selection Tabs */}
      <div className="flex rounded-xl bg-slate-950/70 p-1 border border-slate-800 mb-6">
        <button
          type="button"
          onClick={() => setActiveRole("candidate")}
          className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
            activeRole === "candidate"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Job Seeker (Candidate)
        </button>
        <button
          type="button"
          onClick={() => setActiveRole("employer")}
          className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
            activeRole === "employer"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Hiring Organization (Employer)
        </button>
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          {activeRole === "employer"
            ? "Register Your Hiring Organization"
            : "Create Candidate Profile"}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {activeRole === "employer"
            ? "Complete organization verification details to post vacancies and review applicants"
            : "Join thousands of job seekers with 1-click apply and resume tracking"}
        </p>
      </div>

      {/* Direct Social OAuth for Candidates */}
      {activeRole === "candidate" && (
        <div className="mb-6 space-y-4">
          <SocialAuthButtons role="candidate" next={nextParam} />
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-slate-900 px-3 text-slate-500">or register with email</span>
            </div>
          </div>
        </div>
      )}

      {/* Form Error Banner */}
      {registerState?.error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{registerState.error}</span>
        </div>
      )}

      {/* Registration Form */}
      <form action={formAction} className="space-y-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            {activeRole === "employer" ? "Primary Contact / Recruiter Name" : "Your Full Name"}
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              name="fullName"
              type="text"
              required
              placeholder="e.g. Rahul Sharma"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Employer Specific Verification Fields */}
        {activeRole === "employer" && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Official Company / Legal Organization Name <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <Building className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  name="companyName"
                  type="text"
                  required
                  placeholder="e.g. Acme Tech Solutions Pvt Ltd"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Your Role / Job Title
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    name="jobTitle"
                    type="text"
                    placeholder="e.g. Talent Acquisition Lead"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Company Website
                </label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    name="companyWebsite"
                    type="url"
                    placeholder="https://company.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Email Address */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            {activeRole === "employer" ? (
              <span>
                Corporate Work Email <span className="text-red-400">*</span>{" "}
                <span className="text-[11px] text-slate-400 font-normal">
                  (@company.com, no personal gmail)
                </span>
              </span>
            ) : (
              "Email Address"
            )}
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              name="email"
              type="email"
              required
              placeholder={activeRole === "employer" ? "recruiter@yourcompany.com" : "you@example.com"}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Employer Verification Notice */}
        {activeRole === "employer" && (
          <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-900/60 text-xs text-blue-300 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" />
            <span>
              All employer accounts undergo manual identity & domain verification by ToolOut moderators before vacancy listings appear in public search.
            </span>
          </div>
        )}

        <input type="hidden" name="role" value={activeRole} />
        <input type="hidden" name="next" value={nextParam} />

        <Button
          type="submit"
          variant="primary"
          disabled={isPending}
          className="w-full justify-center py-2.5 text-sm font-semibold gap-2 mt-2"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying and Creating Account...
            </>
          ) : (
            <>
              {activeRole === "employer" ? "Create Employer Hiring Desk" : "Create Candidate Account"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      {/* Footer */}
      <div className="mt-6 pt-6 border-t border-slate-800 text-center">
        <p className="text-xs text-slate-400">
          Already have an account?{" "}
          <Link
            href={`/login?role=${activeRole}${nextParam ? `&next=${encodeURIComponent(nextParam)}` : ""}`}
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Sign In to {activeRole === "employer" ? "Employer Desk" : "Candidate Workspace"}
          </Link>
        </p>
      </div>
    </Card>
  );
}
