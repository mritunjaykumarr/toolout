import type { NormalizedJobInput, JobProviderAdapter } from "../types";
import { slugify } from "../types";

interface RemotiveJobItem {
  id: number | string;
  url: string;
  title: string;
  company_name: string;
  company_logo?: string;
  category?: string;
  job_type?: string;
  publication_date?: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
  tags?: string[];
}

interface RemotiveApiResponse {
  "job-count"?: number;
  jobs?: RemotiveJobItem[];
}

export class RemotiveAdapter implements JobProviderAdapter {
  providerId = "remotive" as const;
  displayName = "Remotive Public Developer Feed";

  isConfigured(): boolean {
    return true; // Free, authorized public REST API
  }

  async fetchJobs(): Promise<NormalizedJobInput[]> {
    try {
      const response = await fetch("https://remotive.com/api/remote-jobs?limit=50", {
        headers: {
          "User-Agent": "ToolOutJobs/1.0 (+https://jobs.toolout.online)",
          Accept: "application/json",
        },
        next: { revalidate: 3600 },
      });

      if (!response.ok) {
        console.warn(`[RemotiveAdapter] HTTP ${response.status} returned from Remotive.`);
        return [];
      }

      const data: RemotiveApiResponse = await response.json();
      const items = Array.isArray(data.jobs) ? data.jobs : [];

      return items.map((item) => {
        const companySlug = slugify(item.company_name || "Company");
        const jobSlug = `${companySlug}-${slugify(item.title)}-${item.id}`;

        // Map remote employment type
        let employmentType: NormalizedJobInput["employmentType"] = "full_time";
        const jt = (item.job_type || "").toLowerCase();
        if (jt.includes("contract") || jt.includes("freelance")) {
          employmentType = "contract";
        } else if (jt.includes("part")) {
          employmentType = "part_time";
        } else if (jt.includes("intern")) {
          employmentType = "internship";
        }

        // Clean HTML description to plain text snippet
        const rawDesc = item.description || "";
        const cleanDesc = rawDesc
          .replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/\s+/g, " ")
          .trim();

        return {
          sourceProvider: "remotive" as const,
          sourceName: "Remotive",
          externalJobId: String(item.id),
          title: item.title,
          slug: jobSlug,
          companyName: item.company_name || "Hiring Partner",
          companySlug,
          companyLogoUrl: item.company_logo || undefined,
          companyWebsiteUrl: undefined,
          location: item.candidate_required_location || "Worldwide Remote",
          description: cleanDesc.slice(0, 3000),
          workArrangement: "remote",
          employmentType,
          experienceLevel: "mid",
          applicationType: "external",
          canonicalUrl: item.url,
          applyUrl: item.url,
          publicationDate: item.publication_date || new Date().toISOString(),
          skills: Array.isArray(item.tags) ? item.tags.slice(0, 8) : [],
          category: item.category || "Engineering",
        };
      });
    } catch (err) {
      console.error("[RemotiveAdapter] Failed to fetch jobs:", err);
      return [];
    }
  }
}
