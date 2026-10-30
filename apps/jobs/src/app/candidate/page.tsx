import { SwitchWorkspaceCard } from "@/components/auth/SwitchWorkspaceCard";
import type { Metadata } from "next";
import Link from "next/link";
import { Container, Card, Badge, Button } from "@/components/ui";
import {
  User,
  FileText,
  CheckCircle,
  Clock,
  Briefcase,
  AlertTriangle,
  Building2,
  Mail,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  FileCheck2,
  Download,
  Settings,
} from "lucide-react";
import { requireAuth } from "@/lib/auth/server";
import { getCandidateProfileData } from "./actions";
import { calculateProfileCompletion } from "@/lib/utils/candidateValidation";

export const metadata: Metadata = {
  title: "Candidate Workspace | ToolOut Jobs",
  description: "Manage your applications, profile preferences, and saved resumes.",
};

interface CandidatePageProps {
  searchParams?: Promise<{ notice?: string }>;
}

export default async function CandidatePage({ searchParams }: CandidatePageProps) {
  // Server-side authentication and role guard
  const auth = await requireAuth({
    allowedRoles: ["candidate", "admin"],
    currentPath: "/candidate",
  });

  const resolvedParams = searchParams ? await searchParams : {};
  const isRoleRestrictedNotice = resolvedParams.notice === "role_restricted";
  const isOnboardingCompleteNotice = resolvedParams.notice === "onboarding_complete";

  // Fetch full profile data
  const profileData = await getCandidateProfileData();
  const profile = profileData?.profile;
  const experiences = profileData?.experiences || [];
  const education = profileData?.education || [];
  const skills = profileData?.skills || [];
  const resumes = profileData?.resumes || [];
  const preferences = profileData?.preferences;

  // Calculate profile completion percentage
  const completionPercentage = calculateProfileCompletion({
    profile,
    experiences,
    education,
    skills,
    projects: profileData?.projects,
    resumes,
    preferences,
  });

  const primaryResume = resumes.find((r) => r.is_primary) || resumes[0];

  return (
    <div className="py-8 md:py-12 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <Container size="xl">
        {/* Notice Alerts */}
        {isRoleRestrictedNotice && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3 text-sm text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Candidate Workspace Active</p>
              <p>
                The page you attempted to access is restricted to verified employers. You have been
                directed to your Candidate Workspace.
              </p>
            </div>
          </div>
        )}

        {isOnboardingCompleteNotice && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Candidate Profile Updated</p>
              <p>
                Your professional profile details and resumes have been securely recorded. You are now ready for 1-click apply!
              </p>
            </div>
          </div>
        )}

        {/* User Identity Welcome Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Welcome back, {profile?.full_name || auth.fullName}
              </h1>
              <Badge variant="default" className="capitalize">
                {auth.role}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {auth.user.email}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Session Verified
              </span>
              {profile?.city && (
                <>
                  <span>•</span>
                  <span>{profile.city}{profile.state ? `, ${profile.state}` : ""}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/candidate/applications">
              <Button variant="outline" size="sm" className="gap-1.5 font-semibold text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900">
                <FileCheck2 className="w-4 h-4" />
                My Applications
              </Button>
            </Link>
            <Link href="/candidate/onboarding">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Settings className="w-4 h-4" />
                Edit Profile Wizard
              </Button>
            </Link>
            <Link href="/jobs">
              <Button variant="primary" size="sm" className="gap-1.5">
                <Briefcase className="w-4 h-4" />
                Browse Vacancies
              </Button>
            </Link>
          </div>
        </div>

        {/* Profile Strength & Key Metrics Banner */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
          <Card className="p-5 md:col-span-2 bg-gradient-to-r from-blue-50 to-indigo-50/50 dark:from-blue-950/30 dark:to-indigo-950/20 border-blue-200 dark:border-blue-900/60">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Profile Strength</h3>
              </div>
              <span className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                {completionPercentage}%
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden mb-3">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>
                {completionPercentage >= 80
                  ? "Great job! Your profile stands out to recruiters."
                  : "Complete education, skills, and resume to reach 100%."}
              </span>
              {completionPercentage < 100 && (
                <Link
                  href="/candidate/onboarding"
                  className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Improve Profile →
                </Link>
              )}
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Notice Period</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {profile?.notice_period_days !== null && profile?.notice_period_days !== undefined
                  ? `${profile.notice_period_days} Days`
                  : "Immediate"}
              </h3>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600">
              <User className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Experience</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {profile?.experience_years ? `${profile.experience_years} Years` : "Fresher"}
              </h3>
            </div>
          </Card>
        </div>

        {/* Dashboard 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column: Profile Sections */}
          <div className="lg:col-span-2 space-y-6">
            {/* Professional Headline & Summary */}
            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  About & Summary
                </h2>
                <Link href="/candidate/onboarding">
                  <span className="text-xs font-semibold text-blue-600 hover:underline">Edit</span>
                </Link>
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {profile?.headline || "No headline set. Add a professional title in onboarding."}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {profile?.career_summary ||
                  "Add a concise summary highlighting your engineering experience and career goals."}
              </p>
            </Card>

            {/* Work Experiences */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  Work Experience ({experiences.length})
                </h2>
                <Link href="/candidate/onboarding">
                  <span className="text-xs font-semibold text-blue-600 hover:underline">Manage</span>
                </Link>
              </div>

              {experiences.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No experience records added.</p>
              ) : (
                <div className="space-y-4">
                  {experiences.map((exp) => (
                    <div key={exp.id || exp.company_name} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{exp.job_title}</h4>
                        <span className="text-xs text-slate-400">
                          {exp.start_date} — {exp.is_current ? "Present" : exp.end_date}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {exp.company_name} • <span className="capitalize">{exp.location_type}</span>
                      </p>
                      {exp.responsibilities && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                          {exp.responsibilities}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Education */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  Education ({education.length})
                </h2>
                <Link href="/candidate/onboarding">
                  <span className="text-xs font-semibold text-blue-600 hover:underline">Manage</span>
                </Link>
              </div>

              {education.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No education records added.</p>
              ) : (
                <div className="space-y-4">
                  {education.map((edu) => (
                    <div key={edu.id || edu.degree} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{edu.degree}</h4>
                        {edu.end_date && <span className="text-xs text-slate-400">{edu.end_date}</span>}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {edu.institution} {edu.grade_value ? `• ${edu.grade_value}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Skills */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  Key Skills & Proficiencies ({skills.length})
                </h2>
                <Link href="/candidate/onboarding">
                  <span className="text-xs font-semibold text-blue-600 hover:underline">Manage</span>
                </Link>
              </div>

              {skills.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No skills added.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span
                      key={s.name}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        s.is_primary
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {s.is_primary && "* "}
                      {s.name}
                      <span className="opacity-70 text-[10px] capitalize">({s.proficiency})</span>
                    </span>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Right Sidebar: Resumes & Preferences */}
          <div className="space-y-6">
            {/* Primary Resume Card */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-blue-600" />
                  Primary Resume
                </h2>
                <Link href="/candidate/onboarding">
                  <span className="text-xs font-semibold text-blue-600 hover:underline">Upload</span>
                </Link>
              </div>

              {primaryResume ? (
                <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {primaryResume.resume_title}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {primaryResume.file_name} &bull; {primaryResume.file_size_bytes ? (primaryResume.file_size_bytes / (1024 * 1024)).toFixed(2) : "0.00"} MB
                      </p>
                    </div>
                    <Badge variant="default">Primary</Badge>
                  </div>

                  <a
                    href={`/api/candidate/resume/download/${primaryResume.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full"
                  >
                    <Button variant="outline" size="sm" className="w-full gap-1.5">
                      <Download className="w-3.5 h-3.5" />
                      Download Resume
                    </Button>
                  </a>
                </div>
              ) : (
                <div className="text-center py-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl space-y-2">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs text-slate-500">No resume attached to profile</p>
                  <Link href="/candidate/onboarding">
                    <Button variant="primary" size="sm" className="gap-1 mt-1">
                      Upload Resume
                    </Button>
                  </Link>
                </div>
              )}
            </Card>

<SwitchWorkspaceCard currentRole="candidate" />`r`n`r`n            {/* Job Preferences Card */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Career Preferences</h2>
                <Link href="/candidate/onboarding">
                  <span className="text-xs font-semibold text-blue-600 hover:underline">Edit</span>
                </Link>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 block mb-0.5">Desired Roles:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {preferences?.desired_job_titles?.join(", ") || "Any engineering role"}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block mb-0.5">Preferred Locations:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {preferences?.preferred_locations?.join(", ") || "Remote / Anywhere"}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block mb-0.5">Work Arrangement:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                    {preferences?.work_arrangement?.join(", ") || "Remote, Hybrid"}
                  </span>
                </div>
              </div>
            </Card>

            {/* Employer Link */}
            <Card className="p-6 bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Building2 className="w-4 h-4 text-blue-600" />
                Are you also hiring?
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Employers and recruiters manage company listings through the Employer Desk.
              </p>
              <Link href="/register?role=employer">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                  Create an Employer Account →
                </span>
              </Link>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
