import type { Metadata } from "next";
import Link from "next/link";
import { Container, Card, Badge, Button, Input, EmptyState } from "@/components/ui";
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  Sparkles,
  ArrowRight,
  Filter,
  DollarSign,
} from "lucide-react";
import { getJobs } from "@/lib/jobs/repository";
import type { WorkArrangement, EmploymentType, ExperienceLevel, SourceProvider } from "@/types/job";
import { ALL_JOB_CATEGORIES, QUALIFICATION_LEVELS, MAJOR_INDIAN_STATES } from "@/lib/jobs/categories";

export const metadata: Metadata = {
  title: "Explore Openings & MNC Careers | ToolOut Jobs",
  description:
    "Discover verified jobs across all industries — IT, Engineering, Banking, Healthcare, Education, Sales and verified hiring partners. Apply with 1-click or official company portals.",
};

interface JobsPageProps {
  searchParams?: Promise<{
    q?: string;
    company?: string;
    location?: string;
    state?: string;
    category?: string;
    qualification?: string;
    fresher?: string;
    minSalary?: string;
    work?: string;
    type?: string;
    exp?: string;
    source?: string;
    page?: string;
  }>;
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const params = searchParams ? await searchParams : {};
  const query = params.q || "";
  const category = params.category || "all";
  const stateFilter = params.state || "all";
  const qualification = params.qualification || "all";
  const isFresher = params.fresher === "true";
  const minSalary = params.minSalary ? parseInt(params.minSalary, 10) : undefined;
  const workArrangement = (params.work || "all") as WorkArrangement | "all";
  const employmentType = (params.type || "all") as EmploymentType | "all";
  const experienceLevel = (params.exp || "all") as ExperienceLevel | "all";
  const source = (params.source || "all") as SourceProvider | "all";
  const page = parseInt(params.page || "1", 10) || 1;

  const { jobs, total, totalPages } = await getJobs({
    query,
    company: params.company,
    location: params.location,
    state: stateFilter !== "all" ? stateFilter : undefined,
    category: category !== "all" ? category : undefined,
    qualification: qualification !== "all" ? qualification : undefined,
    isFresherFriendly: isFresher || undefined,
    minSalary,
    workArrangement,
    employmentType,
    experienceLevel,
    source,
    page,
    pageSize: 12,
  });

  return (
    <div className="py-8 md:py-12 bg-slate-50/50 dark:bg-slate-950 min-h-screen">
      <Container size="xl">
        {/* Header Hero Section */}
        <div className="mb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MNC & Corporate Job Discovery Aggregator</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Explore Careers & Verified Vacancies
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            Discover verified openings from leading MNCs, tech enterprises, and ToolOut partner organizations.
            Apply seamlessly with 1-Click using your candidate profile or directly on official company career portals.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <form method="GET" action="/jobs" className="mb-8 space-y-4">
          <div className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-4">
              <Input
                name="q"
                defaultValue={query}
                placeholder="Job title, skills (e.g. Mechanical, React, Finance)..."
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>

            {/* Location Input */}
            <div className="md:col-span-3">
              <Input
                name="location"
                defaultValue={params.location || ""}
                placeholder="Location (e.g. Mumbai, Bengaluru, Remote)..."
                leftIcon={<MapPin className="w-4 h-4 text-slate-400" />}
              />
            </div>

            {/* Category Select */}
            <div className="md:col-span-3">
              <select
                name="category"
                defaultValue={category}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Industries ({ALL_JOB_CATEGORIES.length})</option>
                {ALL_JOB_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Work Mode Select */}
            <div className="md:col-span-1">
              <select
                name="work"
                defaultValue={workArrangement}
                className="w-full px-2 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Work Mode</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-Site</option>
              </select>
            </div>

            {/* Submit Button */}
            <div className="md:col-span-2">
              <Button type="submit" variant="primary" className="w-full justify-center gap-2">
                <Search className="w-4 h-4" />
                Find Jobs
              </Button>
            </div>
          </div>

          {/* Secondary Filter Controls: Qualification, State, Fresher */}
          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-center text-xs">
            {/* Qualification Level */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Qualification</label>
              <select
                name="qualification"
                defaultValue={qualification}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {QUALIFICATION_LEVELS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.label}
                  </option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">State / Region</label>
              <select
                name="state"
                defaultValue={stateFilter}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {MAJOR_INDIAN_STATES.map((s) => (
                  <option key={s} value={s === "All States" ? "all" : s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Employment Type */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Job Type</label>
              <select
                name="type"
                defaultValue={employmentType}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="all">All Employment Types</option>
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship / Trainee</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>

            {/* Fresher Friendly Checkbox */}
            <div className="flex items-center gap-2 pt-4 sm:pt-3">
              <input
                type="checkbox"
                id="fresherCheck"
                name="fresher"
                value="true"
                defaultChecked={isFresher}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="fresherCheck" className="text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                Fresher Friendly (0 Exp)
              </label>
            </div>
          </div>

          {/* Quick Filter Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Source:
            </span>
            {[
              { id: "all", label: "All Opportunities" },
              { id: "corporate_feed", label: "Top MNCs (Amazon, Microsoft, TCS...)" },
              { id: "internal", label: "1-Click Apply Partners" },
              { id: "remoteok", label: "RemoteOK Verified" },
              { id: "arbeitnow", label: "Arbeitnow Verified" },
            ].map((opt) => (
              <Link
                key={opt.id}
                href={`/jobs?q=${encodeURIComponent(query)}&source=${opt.id}&work=${workArrangement}`}
                className={`px-3 py-1 rounded-full border transition-colors ${
                  source === opt.id
                    ? "bg-blue-600 text-white border-blue-600 font-semibold"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                }`}
              >
                {opt.label}
              </Link>
            ))}
          </div>
        </form>

        {/* Results Info Banner */}
        <div className="flex items-center justify-between mb-6 text-sm text-slate-500 dark:text-slate-400">
          <span>
            Showing <strong className="text-slate-900 dark:text-white">{jobs.length}</strong> of{" "}
            <strong className="text-slate-900 dark:text-white">{total}</strong> verified opportunities
          </span>
          {(source !== "all" || category !== "all" || query || params.location) && (
            <Link href="/jobs" className="text-xs text-blue-600 hover:underline">
              Clear all filters
            </Link>
          )}
        </div>

        {/* Job Listings Grid */}
        {jobs.length === 0 ? (
          <EmptyState
            title="No matching job opportunities found"
            description="Try adjusting your search keywords, clearing filters, or exploring all corporate and remote vacancies."
            actionText="View All Vacancies"
            onAction={() => {}}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
            {jobs.map((job) => {
              const isInternal = job.application_type === "internal";
              return (
                <Card
                  key={job.id}
                  className="p-5 sm:p-6 flex flex-col justify-between hover:shadow-md hover:border-blue-300 dark:hover:border-blue-900 transition-all duration-200 group"
                >
                  <div className="space-y-4">
                    {/* Top Row: Company & Badges */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300 overflow-hidden font-bold text-sm flex-shrink-0">
                          {job.company?.logo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={job.company.logo_url}
                              alt={job.company.name}
                              className="w-full h-full object-contain p-2"
                            />
                          ) : (
                            <Building2 className="w-6 h-6 text-blue-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                            {job.company?.name || "Corporate Employer"}
                          </p>
                          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                            {job.title}
                          </h2>
                        </div>
                      </div>

                      {/* Application Method Badge */}
                      {isInternal ? (
                        <Badge variant="success" className="flex-shrink-0 text-[10px] py-0.5">
                          1-Click Apply
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="flex-shrink-0 text-[10px] py-0.5">
                          Official Portal
                        </Badge>
                      )}
                    </div>

                    {/* Metadata chips */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 capitalize">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                        {job.work_arrangement} • {job.employment_type.replace("_", " ")}
                      </span>
                      {job.category && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-medium text-[11px]">
                          {job.subcategory || job.category.replace("-", " ")}
                        </span>
                      )}
                      {job.is_fresher_friendly && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-medium text-[11px]">
                          Fresher Friendly
                        </span>
                      )}
                      {job.salary_visible && (job.min_salary || job.max_salary) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold">
                          <DollarSign className="w-3 h-3" />
                          {job.salary_currency}{" "}
                          {job.min_salary ? Number(job.min_salary).toLocaleString() : ""}
                          {job.max_salary ? ` - ${Number(job.max_salary).toLocaleString()}` : "+"}
                        </span>
                      )}
                    </div>

                    {/* Skills pills */}
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skills.slice(0, 4).map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 text-[11px] rounded bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/40"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 4 && (
                          <span className="text-[11px] text-slate-400 px-1 py-0.5">
                            +{job.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bottom Footer: Source & Actions */}
                  <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1 truncate max-w-[200px]">
                      Source: <span className="font-medium text-slate-600 dark:text-slate-300 truncate">{job.source_name}</span>
                    </span>

                    <Link href={`/jobs/${job.slug}`}>
                      <Button variant="outline" size="sm" className="gap-1 font-semibold group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
                        View Role
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            {page > 1 && (
              <Link
                href={`/jobs?q=${encodeURIComponent(query)}&page=${page - 1}&source=${source}&work=${workArrangement}`}
              >
                <Button variant="outline" size="sm">
                  Previous Page
                </Button>
              </Link>
            )}
            <span className="text-xs text-slate-500 px-3">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Link
                href={`/jobs?q=${encodeURIComponent(query)}&page=${page + 1}&source=${source}&work=${workArrangement}`}
              >
                <Button variant="outline" size="sm">
                  Next Page
                </Button>
              </Link>
            )}
          </div>
        )}
      </Container>
    </div>
  );
}
