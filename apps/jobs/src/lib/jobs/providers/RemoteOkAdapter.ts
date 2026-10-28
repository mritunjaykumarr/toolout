import type { NormalizedJobInput, JobProviderAdapter } from "../types";
import { slugify } from "../types";

interface RemoteOkJobItem {
  id: string | number;
  slug?: string;
  position: string;
  company: string;
  company_logo?: string;
  description?: string;
  location?: string;
  url: string;
  apply_url?: string;
  tags?: string[];
  date?: string;
  salary_min?: number;
  salary_max?: number;
}

export class RemoteOkAdapter implements JobProviderAdapter {
  providerId = "remoteok" as const;
  displayName = "RemoteOK Authorized Public Feed";

  isConfigured(): boolean {
    return true; // Public authorized API, no secret credentials required
  }

  async fetchJobs(): Promise<NormalizedJobInput[]> {
    try {
      const response = await fetch("https://remoteok.com/api", {
        headers: {
          "User-Agent": "ToolOutJobs/1.0 (+https://jobs.toolout.online)",
          Accept: "application/json",
        },
        next: { revalidate: 3600 },
      });

      if (!response.ok) {
        console.warn(`[RemoteOkAdapter] HTTP ${response.status} returned from RemoteOK feed.`);
        return [];
      }

      const json = await response.json();
      // First item is legal terms / meta object, filter to items with position
      const items: RemoteOkJobItem[] = Array.isArray(json)
        ? json.filter((i) => i && typeof i === "object" && Boolean(i.position && i.company))
        : [];

      return items.slice(0, 50).map((item) => {
        const companySlug = slugify(item.company);
        const externalId = String(item.id);
        const jobSlug = `remoteok-${externalId}-${slugify(item.position).slice(0, 40)}`;

        // Map experience level from position
        let experienceLevel: "entry" | "mid" | "senior" | "lead" | "executive" = "mid";
        const titleLower = item.position.toLowerCase();
        if (titleLower.includes("senior") || titleLower.includes("sr.")) experienceLevel = "senior";
        else if (titleLower.includes("lead") || titleLower.includes("principal")) experienceLevel = "lead";
        else if (titleLower.includes("junior") || titleLower.includes("entry") || titleLower.includes("intern")) experienceLevel = "entry";

        return {
          title: item.position,
          slug: jobSlug,
          companyName: item.company,
          companySlug,
          companyLogoUrl: item.company_logo || null,
          companyWebsiteUrl: null,
          companyCareersUrl: item.url,
          description: item.description || "View full job description on verified RemoteOK opening.",
          requirements: null,
          responsibilities: null,
          skills: item.tags || [],
          location: item.location || "Remote Worldwide",
          workArrangement: "remote",
          employmentType: "full_time",
          experienceLevel,
          minSalary: item.salary_min || null,
          maxSalary: item.salary_max || null,
          salaryCurrency: "USD",
          salaryVisible: Boolean(item.salary_min || item.salary_max),
          applicationType: "external",
          sourceProvider: "remoteok",
          sourceName: "RemoteOK Verified Feed",
          externalJobId: externalId,
          canonicalUrl: item.url,
          applyUrl: item.apply_url || item.url,
          publicationDate: item.date ? new Date(item.date).toISOString() : null,
          expiresAt: null,
        };
      });
    } catch (err) {
      console.error("[RemoteOkAdapter] Error fetching jobs:", err);
      return [];
    }
  }
}
