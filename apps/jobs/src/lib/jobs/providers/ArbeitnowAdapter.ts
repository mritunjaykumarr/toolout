import type { NormalizedJobInput, JobProviderAdapter } from "../types";
import { slugify } from "../types";

interface ArbeitnowJobItem {
  slug: string;
  title: string;
  company_name: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number;
}

export class ArbeitnowAdapter implements JobProviderAdapter {
  providerId = "arbeitnow" as const;
  displayName = "Arbeitnow Authorized Public Feed";

  isConfigured(): boolean {
    return true; // Public authorized API, no secret credentials required
  }

  async fetchJobs(): Promise<NormalizedJobInput[]> {
    try {
      const response = await fetch("https://www.arbeitnow.com/api/job-board-api", {
        headers: {
          "User-Agent": "ToolOutJobs/1.0 (+https://jobs.toolout.online)",
          Accept: "application/json",
        },
        next: { revalidate: 3600 },
      });

      if (!response.ok) {
        console.warn(`[ArbeitnowAdapter] HTTP ${response.status} returned from Arbeitnow feed.`);
        return [];
      }

      const json = await response.json();
      const items: ArbeitnowJobItem[] = json.data || [];

      return items.slice(0, 50).map((item) => {
        const companySlug = slugify(item.company_name);
        const jobSlug = `arbeitnow-${item.slug}`;
        
        // Map employment type
        let employmentType: "full_time" | "part_time" | "contract" | "internship" | "freelance" = "full_time";
        const typesLower = (item.job_types || []).map((t) => t.toLowerCase());
        if (typesLower.some((t) => t.includes("part"))) employmentType = "part_time";
        else if (typesLower.some((t) => t.includes("contract"))) employmentType = "contract";
        else if (typesLower.some((t) => t.includes("intern"))) employmentType = "internship";

        // Map experience level from title/tags
        let experienceLevel: "entry" | "mid" | "senior" | "lead" | "executive" = "mid";
        const titleLower = item.title.toLowerCase();
        if (titleLower.includes("senior") || titleLower.includes("sr.")) experienceLevel = "senior";
        else if (titleLower.includes("lead") || titleLower.includes("principal")) experienceLevel = "lead";
        else if (titleLower.includes("junior") || titleLower.includes("entry") || titleLower.includes("intern")) experienceLevel = "entry";

        return {
          title: item.title,
          slug: jobSlug,
          companyName: item.company_name,
          companySlug,
          companyWebsiteUrl: null,
          companyCareersUrl: item.url,
          description: item.description || "View full job description on verified partner portal.",
          requirements: null,
          responsibilities: null,
          skills: item.tags || [],
          location: item.location || (item.remote ? "Remote" : "Global"),
          workArrangement: item.remote ? "remote" : "onsite",
          employmentType,
          experienceLevel,
          minSalary: null,
          maxSalary: null,
          salaryCurrency: "USD",
          salaryVisible: false,
          applicationType: "external",
          sourceProvider: "arbeitnow",
          sourceName: "Arbeitnow Verified Feed",
          externalJobId: item.slug,
          canonicalUrl: item.url,
          applyUrl: item.url,
          publicationDate: item.created_at ? new Date(item.created_at * 1000).toISOString() : null,
          expiresAt: null,
        };
      });
    } catch (err) {
      console.error("[ArbeitnowAdapter] Error fetching jobs:", err);
      return [];
    }
  }
}
