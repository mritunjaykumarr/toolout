import { SwitchWorkspaceCard } from "@/components/auth/SwitchWorkspaceCard";
import type { Metadata } from "next";
import Link from "next/link";
import { Container, Card, Badge } from "@/components/ui";
import {
  Building2,
  Users,
  Briefcase,
  AlertTriangle,
  Mail,
  ShieldCheck,
  User,
  ArrowRight,
} from "lucide-react";
import { requireAuth } from "@/lib/auth/server";
import { getEmployerJobsAction } from "./actions";
import { EmployerJobsClient } from "./EmployerJobsClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Employer Hiring Desk | ToolOut Jobs",
  description: "Publish vacancies, review applicant submissions, and manage company hiring.",
};

interface EmployerPageProps {
  searchParams?: Promise<{ notice?: string }>;
}

export default async function EmployerPage({ searchParams }: EmployerPageProps) {
  // Server-side authentication and role guard
  const auth = await requireAuth({
    allowedRoles: ["employer", "admin"],
    currentPath: "/employer",
  });

  const resolvedParams = searchParams ? await searchParams : {};
  const isRoleRestrictedNotice = resolvedParams.notice === "role_restricted";

  // Fetch employer's published and draft jobs
  const { jobs: employerJobs } = await getEmployerJobsAction();

  // Check verification status from employer_profiles
  let verificationStatus = "pending_verification";
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: profile } = await supabase
      .from("employer_profiles")
      .select("verification_status")
      .eq("user_id", auth.user.id)
      .maybeSingle();

    if (profile?.verification_status) {
      verificationStatus = profile.verification_status;
    }
  }

  const isVerified = auth.role === "admin" || verificationStatus === "verified";
  const companyName = auth.companyName || auth.fullName || "Hiring Partner";

  return (
    <div className="py-8 md:py-12 bg-slate-50/50 dark:bg-slate-950 min-h-screen">
      <Container size="xl">
        {/* Role restriction notice if redirected */}
        {isRoleRestrictedNotice && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3 text-sm text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Employer Desk Active</p>
              <p>
                The page you attempted to access is restricted to candidates. You have been directed
                to your Employer Hiring Desk.
              </p>
            </div>
          </div>
        )}

        {/* Verification Status Banner */}
        {!isVerified && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Employer Account Pending Administrative Verification</p>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Your organization profile is currently undergoing verification by ToolOut moderators.
                Any vacancies you draft will remain in <span className="font-semibold">Review / Draft</span> status and will not appear in the public jobs directory until your account is approved.
              </p>
            </div>
          </div>
        )}

        {/* Employer Identity Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {companyName} Hiring Desk
              </h1>
              <Badge variant="accent" className="capitalize">
                {auth.role}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {auth.fullName}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {auth.user.email}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isVerified ? "Verified Employer Organization" : "Pending Verification Review"}
              </span>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Active Listings</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {employerJobs.filter((j) => j.status === "active").length}
              </h3>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Listings</p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {employerJobs.length}
              </h3>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Company Verification</p>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                {verificationStatus.replace(/_/g, " ")}
              </h3>
            </div>
          </Card>
        </div>

        {/* Employer Vacancies & Sidebar Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="p-6">
              <EmployerJobsClient
                initialJobs={employerJobs}
                companyName={companyName}
                isVerified={isVerified}
              />
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Company Discovery
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Check how your organization and active openings appear to job seekers in the public directory.
              </p>
              <div className="pt-2">
                <Link href="/companies">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                    View Public Directory
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            </Card>

            <Card className="p-6 bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <User className="w-4 h-4 text-blue-600" />
                Switch to Candidate Workspace
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                If you also apply to jobs, you can switch to your candidate profile.
              </p>
              <Link href="/candidate">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                  Visit Candidate Workspace →
                </span>
              </Link>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
