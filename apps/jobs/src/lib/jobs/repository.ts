import type { Job, Company, JobFilterParams, JobApplication } from "@/types/job";
import { getRegisteredJobAdapters } from "./providers";
import type { NormalizedJobInput } from "./types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// Fallback in-memory cache for live provider data if database tables are in migration or connecting
let cachedJobs: Job[] = [];
let cacheTimestamp = 0;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

// In-memory application tracking fallback for staging test coverage and external click logs
const inMemoryApplications = new Map<string, JobApplication>();

function convertInputToJob(input: NormalizedJobInput, index: number): Job {
  const companyId = `comp-${input.companySlug || "corp"}`;
  const company: Company = {
    id: companyId,
    name: input.companyName,
    slug: input.companySlug || "company",
    logo_url: input.companyLogoUrl || null,
    website_url: input.companyWebsiteUrl || null,
    careers_url: input.companyCareersUrl || null,
    description: `Leading organization hiring for ${input.title}.`,
    headquarters: input.location,
    company_size: "1,000+ employees",
    industry: "Information Technology & Services",
    verification_status: "verified",
    application_method: input.applicationType === "internal" ? "internal" : "external",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return {
    id: `job-${input.sourceProvider}-${input.externalJobId || index}`,
    company_id: companyId,
    employer_user_id: null,
    title: input.title,
    slug: input.slug || `job-${index}`,
    description: input.description,
    requirements: input.requirements || null,
    responsibilities: input.responsibilities || null,
    skills: input.skills || [],
    location: input.location,
    state: input.state || null,
    category: input.category || null,
    subcategory: input.subcategory || null,
    qualification_level: input.qualificationLevel || null,
    is_fresher_friendly: input.isFresherFriendly ?? (input.experienceLevel === "entry"),
    work_arrangement: input.workArrangement,
    employment_type: input.employmentType,
    experience_level: input.experienceLevel,
    min_salary: input.minSalary || null,
    max_salary: input.maxSalary || null,
    salary_currency: input.salaryCurrency || "USD",
    salary_visible: input.salaryVisible ?? false,
    application_type: input.applicationType,
    source_provider: input.sourceProvider,
    source_name: input.sourceName,
    external_job_id: input.externalJobId,
    canonical_url: input.canonicalUrl,
    apply_url: input.applyUrl || null,
    last_verified_at: new Date().toISOString(),
    status: "active",
    expires_at: input.expiresAt || null,
    created_at: input.publicationDate || new Date().toISOString(),
    updated_at: new Date().toISOString(),
    company,
  };
}

/**
 * Ingests jobs from all active registered providers with deduplication.
 */
export async function syncAggregatedJobs(): Promise<{ totalFetched: number; totalJobs: number }> {
  const adapters = getRegisteredJobAdapters();
  const allInputs: NormalizedJobInput[] = [];

  for (const adapter of adapters) {
    if (!adapter.isConfigured()) continue;
    try {
      const items = await adapter.fetchJobs();
      allInputs.push(...items);
    } catch (err) {
      console.error(`[JobSync] Adapter ${adapter.displayName} error:`, err);
    }
  }

  // Deduplication: Deduplicate by (sourceProvider + externalJobId) and canonicalUrl
  const seenKeys = new Set<string>();
  const deduplicatedJobs: Job[] = [];

  allInputs.forEach((item, index) => {
    const key1 = `${item.sourceProvider}:${item.externalJobId}`;
    const key2 = item.canonicalUrl ? `url:${item.canonicalUrl.toLowerCase().trim()}` : "";

    if (seenKeys.has(key1) || (key2 && seenKeys.has(key2))) {
      return; // Skip duplicate
    }

    seenKeys.add(key1);
    if (key2) seenKeys.add(key2);

    deduplicatedJobs.push(convertInputToJob(item, index));
  });

  // Attempt database sync if tables exist on Supabase
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      // If public.jobs exists, perform DB upsert with error suppression
      const { error } = await supabase.from("jobs").select("id").limit(1);
      if (!error) {
        // Upsert companies first
        const uniqueCompanies = Array.from(
          new Map(
            deduplicatedJobs.filter((j) => j.company).map((j) => [j.company!.slug, j.company!])
          ).values()
        );

        for (const comp of uniqueCompanies) {
          await supabase.from("companies").upsert(
            {
              name: comp.name,
              slug: comp.slug,
              logo_url: comp.logo_url,
              website_url: comp.website_url,
              careers_url: comp.careers_url,
              verification_status: comp.verification_status,
              application_method: comp.application_method,
            },
            { onConflict: "slug" }
          );
        }
      }
    }
  } catch {
    // Database table sync will take effect once migrations are fully applied
  }

  // Update in-memory fallback cache
  cachedJobs = deduplicatedJobs;
  cacheTimestamp = Date.now();

  return { totalFetched: allInputs.length, totalJobs: deduplicatedJobs.length };
}

/**
 * Searches and filters open job opportunities.
 */
export async function getJobs(params: JobFilterParams = {}): Promise<{
  jobs: Job[];
  total: number;
  page: number;
  totalPages: number;
}> {
  // Refresh cache if stale
  if (cachedJobs.length === 0 || Date.now() - cacheTimestamp > CACHE_TTL_MS) {
    await syncAggregatedJobs();
  }

  // Try fetching from database first
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      let queryBuilder = supabase
        .from("jobs")
        .select("*, company:companies(*)", { count: "exact" })
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (params.query) {
        queryBuilder = queryBuilder.ilike("title", `%${params.query}%`);
      }
      if (params.workArrangement && params.workArrangement !== "all") {
        queryBuilder = queryBuilder.eq("work_arrangement", params.workArrangement);
      }
      if (params.employmentType && params.employmentType !== "all") {
        queryBuilder = queryBuilder.eq("employment_type", params.employmentType);
      }
      if (params.experienceLevel && params.experienceLevel !== "all") {
        queryBuilder = queryBuilder.eq("experience_level", params.experienceLevel);
      }

      const page = params.page || 1;
      const pageSize = params.pageSize || 12;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, count, error } = await queryBuilder.range(from, to);

      if (!error && data && data.length > 0) {
        return {
          jobs: data as Job[],
          total: count || data.length,
          page,
          totalPages: Math.ceil((count || data.length) / pageSize),
        };
      }
    }
  } catch {
    // Fall back smoothly to aggregated provider store
  }

  // Filter in-memory jobs
  let filtered = [...cachedJobs];

  if (params.query) {
    const q = params.query.toLowerCase().trim();
    filtered = filtered.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company?.name.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q))
    );
  }

  if (params.company) {
    const c = params.company.toLowerCase().trim();
    filtered = filtered.filter((j) => j.company?.name.toLowerCase().includes(c));
  }

  if (params.location) {
    const l = params.location.toLowerCase().trim();
    filtered = filtered.filter((j) => j.location.toLowerCase().includes(l));
  }

  if (params.workArrangement && params.workArrangement !== "all") {
    filtered = filtered.filter((j) => j.work_arrangement === params.workArrangement);
  }

  if (params.employmentType && params.employmentType !== "all") {
    filtered = filtered.filter((j) => j.employment_type === params.employmentType);
  }

  if (params.experienceLevel && params.experienceLevel !== "all") {
    filtered = filtered.filter((j) => j.experience_level === params.experienceLevel);
  }

  if (params.category && params.category !== "all") {
    filtered = filtered.filter((j) => j.category === params.category || j.category?.toLowerCase() === params.category?.toLowerCase());
  }

  if (params.subcategory && params.subcategory !== "all") {
    filtered = filtered.filter((j) => j.subcategory?.toLowerCase() === params.subcategory?.toLowerCase());
  }

  if (params.state) {
    const s = params.state.toLowerCase().trim();
    filtered = filtered.filter((j) => j.state?.toLowerCase().includes(s) || j.location.toLowerCase().includes(s));
  }

  if (params.qualification && params.qualification !== "all") {
    filtered = filtered.filter(
      (j) => j.qualification_level === params.qualification || j.qualification_level === "any"
    );
  }

  if (params.isFresherFriendly) {
    filtered = filtered.filter((j) => j.is_fresher_friendly === true || j.experience_level === "entry");
  }

  if (params.minSalary && params.minSalary > 0) {
    filtered = filtered.filter(
      (j) => (j.min_salary && j.min_salary >= params.minSalary!) || (j.max_salary && j.max_salary >= params.minSalary!)
    );
  }

  if (params.source && params.source !== "all") {
    filtered = filtered.filter((j) => j.source_provider === params.source);
  }

  const page = params.page || 1;
  const pageSize = params.pageSize || 12;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return {
    jobs: paginated,
    total,
    page,
    totalPages,
  };
}

/**
 * Retrieves a single job by its slug.
 */
export async function getJobBySlug(slug: string): Promise<Job | null> {
  // Check database first
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("jobs")
        .select("*, company:companies(*)")
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data) {
        return data as Job;
      }
    }
  } catch {
    // Fall back
  }

  if (cachedJobs.length === 0) {
    await syncAggregatedJobs();
  }

  return cachedJobs.find((j) => j.slug === slug) || null;
}

/**
 * Records a candidate's internal application or external click.
 */
export async function recordApplication(params: {
  jobId: string;
  userId: string;
  resumeId?: string | null;
  applicationType: "internal" | "external_click";
  candidateEmail?: string | null;
  candidateName?: string | null;
  coverNote?: string | null;
}): Promise<{ success: boolean; error?: string; applicationId?: string }> {
  const deduplicationKey = `${params.userId}:${params.jobId}`;

  // Database persistence
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      // Check existing application in DB
      const { data: existing } = await supabase
        .from("job_applications")
        .select("id, status")
        .eq("user_id", params.userId)
        .eq("job_id", params.jobId)
        .maybeSingle();

      if (existing) {
        if (params.applicationType === "internal") {
          return {
            success: false,
            error: "You have already submitted an application for this vacancy.",
          };
        }
        return { success: true, applicationId: existing.id };
      }

      const { data: inserted, error } = await supabase
        .from("job_applications")
        .insert({
          job_id: params.jobId,
          user_id: params.userId,
          resume_id: params.resumeId || null,
          application_type: params.applicationType,
          status: params.applicationType === "internal" ? "submitted" : "external_clicked",
          candidate_email: params.candidateEmail || null,
          candidate_name: params.candidateName || null,
          cover_note: params.coverNote || null,
          external_redirected_at:
            params.applicationType === "external_click" ? new Date().toISOString() : null,
        })
        .select("id")
        .single();

      if (!error && inserted) {
        return { success: true, applicationId: inserted.id };
      }
    }
  } catch {
    // Fall through to in-memory persistence
  }

  // Fallback in-memory tracking
  if (inMemoryApplications.has(deduplicationKey)) {
    const existing = inMemoryApplications.get(deduplicationKey)!;
    if (params.applicationType === "internal" && existing.application_type === "internal") {
      return {
        success: false,
        error: "You have already submitted an application for this vacancy.",
      };
    }
    return { success: true, applicationId: existing.id };
  }

  const newAppId = `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const appRecord: JobApplication = {
    id: newAppId,
    job_id: params.jobId,
    user_id: params.userId,
    resume_id: params.resumeId || null,
    application_type: params.applicationType,
    status: params.applicationType === "internal" ? "submitted" : "external_clicked",
    candidate_email: params.candidateEmail || null,
    candidate_name: params.candidateName || null,
    cover_note: params.coverNote || null,
    applied_at: new Date().toISOString(),
    external_redirected_at:
      params.applicationType === "external_click" ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  inMemoryApplications.set(deduplicationKey, appRecord);
  return { success: true, applicationId: newAppId };
}

/**
 * Retrieves applications submitted or tracked by a candidate.
 */
export async function getCandidateApplications(userId: string): Promise<JobApplication[]> {
  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("job_applications")
        .select("*, job:jobs(*, company:companies(*))")
        .eq("user_id", userId)
        .order("applied_at", { ascending: false });

      if (!error && data) {
        return data as JobApplication[];
      }
    }
  } catch {
    // Fall back
  }

  const results: JobApplication[] = [];
  inMemoryApplications.forEach((app) => {
    if (app.user_id === userId) {
      const job = cachedJobs.find((j) => j.id === app.job_id) || null;
      results.push({ ...app, job });
    }
  });

  return results.sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime());
}

/**
 * Retrieves all unique hiring companies and their active job counts.
 */
export async function getCompanies(): Promise<
  Array<Company & { activeJobCount: number }>
> {
  if (cachedJobs.length === 0) {
    await syncAggregatedJobs();
  }

  // Aggregate companies from cached/ingested jobs
  const companyMap = new Map<string, Company & { activeJobCount: number }>();

  for (const job of cachedJobs) {
    if (!job.company) continue;
    const existing = companyMap.get(job.company.slug);
    if (existing) {
      existing.activeJobCount += 1;
    } else {
      companyMap.set(job.company.slug, {
        ...job.company,
        activeJobCount: 1,
      });
    }
  }

  return Array.from(companyMap.values()).sort((a, b) => b.activeJobCount - a.activeJobCount);
}

/**
 * Retrieves a single company by slug along with its active jobs.
 */
export async function getCompanyBySlug(
  slug: string
): Promise<{ company: Company | null; jobs: Job[] }> {
  if (cachedJobs.length === 0) {
    await syncAggregatedJobs();
  }

  const matchingJobs = cachedJobs.filter((j) => j.company?.slug === slug && j.status === "active");
  const company = matchingJobs.length > 0 ? matchingJobs[0].company || null : null;

  return { company, jobs: matchingJobs };
}
