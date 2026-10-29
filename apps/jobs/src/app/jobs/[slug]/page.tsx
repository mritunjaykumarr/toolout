import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Card, Badge } from "@/components/ui";
import {
  Building2,
  MapPin,
  Briefcase,
  ShieldCheck,
  ArrowLeft,
  Clock,
} from "lucide-react";
import { getJobBySlug, getCandidateApplications } from "@/lib/jobs/repository";
import { getServerUser } from "@/lib/auth/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CandidateResume } from "@/types/candidate";
import { ApplySection } from "./ApplySection";
import ReportJobButton from "@/components/jobs/ReportJobButton";
import { AiJobMatcher } from "@/components/jobs/AiJobMatcher";

interface JobDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    return {
      title: "Job Opening | ToolOut Jobs",
    };
  }

  return {
    title: `${job.title} at ${job.company?.name || "Verified Organization"} | ToolOut Jobs`,
    description: `Apply for ${job.title} in ${job.location}. View requirements, compensation details, and source verification.`,
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  // Fetch authenticated candidate user and resumes for 1-click apply readiness
  const user = await getServerUser();
  let candidateResumes: CandidateResume[] = [];
  let alreadyApplied = false;

  if (user) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: resumes } = await supabase
        .from("candidate_resumes")
        .select("*")
        .eq("user_id", user.id)
        .order("is_primary", { ascending: false });

      if (resumes) {
        candidateResumes = resumes as CandidateResume[];
      }
    }

    const applications = await getCandidateApplications(user.id);
    alreadyApplied = applications.some((a) => a.job_id === job.id && a.application_type === "internal");
  }

  const isInternal = job.application_type === "internal";

  return (
    <div className="py-8 md:py-12 bg-slate-50/50 dark:bg-slate-950 min-h-screen">
      <Container size="lg">
        {/* Breadcrumb / Back Link */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Openings
          </Link>

          <span className="text-xs text-slate-400">
            Job ID: <span className="font-mono text-slate-600 dark:text-slate-300">{job.external_job_id || job.id.slice(0, 8)}</span>
          </span>
        </div>

        {/* Hero Card */}
        <Card className="p-6 md:p-8 mb-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center p-2.5 flex-shrink-0">
                {job.company?.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={job.company.logo_url}
                    alt={job.company.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Building2 className="w-8 h-8 text-blue-600" />
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                    {job.company?.name || "Corporate Employer"}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    <ShieldCheck className="w-3 h-3 text-emerald-500 mr-1" />
                    Verified Sourcing
                  </Badge>
                  {isInternal && (
                    <Badge variant="success" className="text-[10px]">
                      1-Click Direct Apply
                    </Badge>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {job.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {job.location}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 capitalize">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    {job.work_arrangement} • {job.employment_type.replace("_", " ")}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Verified: {new Date(job.last_verified_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Attributes Highlights Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Industry Category</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize truncate block">
                {job.subcategory || job.category?.replace(/-/g, " ") || "All-Industry"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Experience Level</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                {job.is_fresher_friendly ? "Fresher Friendly (0 Exp)" : `${job.experience_level} Level`}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Qualification</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                {job.qualification_level ? job.qualification_level.replace(/_/g, " ") : "Graduate / Any"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Compensation</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {job.salary_visible && (job.min_salary || job.max_salary)
                  ? `${job.salary_currency} ${job.min_salary ? Number(job.min_salary).toLocaleString() : ""}${job.max_salary ? ` - ${Number(job.max_salary).toLocaleString()}` : "+"}`
                  : "Competitive / Market"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Application Method</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {isInternal ? "ToolOut 1-Click" : "Official Portal"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Source Attribution</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                {job.source_name}
              </span>
            </div>
          </div>
        </Card>

        {/* Content & Application Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Description Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Phase 09: AI Job Matcher */}
            <AiJobMatcher jobTitle={job.title} jobSkills={job.skills || []} jobDescription={job.description} />
            {/* Job Description Card */}
            <Card className="p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                  About the Role & Organization
                </h2>
                <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.description}
                </div>
              </div>

              {job.requirements && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2.5">
                    Role Requirements & Qualifications
                  </h3>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {job.requirements}
                  </div>
                </div>
              )}

              {job.responsibilities && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2.5">
                    Core Responsibilities
                  </h3>
                  <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {job.responsibilities}
                  </div>
                </div>
              )}

              {/* Skills Tags */}
              {job.skills && job.skills.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                    Desired Technical Skills & Tooling
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-3 py-1 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-900/60"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Source Attribution & Transparency Box */}
            <Card className="p-5 bg-slate-100/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Data Authenticity & Verification Guarantee
              </div>
              <p>
                ToolOut Jobs aggregates authentic openings from authorized APIs, direct partner employers, and official corporate portals.
                Original posting reference:{" "}
                <a
                  href={job.canonical_url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {job.canonical_url}
                </a>
              </p>
            </Card>
          </div>

          {/* Right Action Sidebar */}
          <div className="space-y-6">
            <ApplySection
              job={job}
              user={user}
              resumes={candidateResumes}
              alreadyApplied={alreadyApplied}
            />

            <ReportJobButton jobId={job.id} jobTitle={job.title} />

            {/* Company Overview Card */}
            <Card className="p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                About {job.company?.name || "Employer"}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {job.company?.description || "Verified organization hiring through ToolOut Jobs."}
              </p>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                {job.company?.website_url && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Website:</span>
                    <a
                      href={job.company.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline truncate max-w-[160px]"
                    >
                      {job.company.website_url.replace(/^https?:\/\//, "")}
                    </a>
                  </div>
                )}
                {job.company?.headquarters && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Headquarters:</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {job.company.headquarters}
                    </span>
                  </div>
                )}
                {job.company?.company_size && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Company Size:</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {job.company.company_size}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
