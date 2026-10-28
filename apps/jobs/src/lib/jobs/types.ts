import type { SourceProvider } from "@/types/job";

export interface NormalizedJobInput {
  title: string;
  slug?: string;
  companyName: string;
  companySlug?: string;
  companyLogoUrl?: string | null;
  companyWebsiteUrl?: string | null;
  companyCareersUrl?: string | null;
  description: string;
  requirements?: string | null;
  responsibilities?: string | null;
  skills?: string[];
  location: string;
  state?: string | null;
  category?: string | null;
  subcategory?: string | null;
  qualificationLevel?: "10th_pass" | "12th_pass" | "diploma" | "graduate" | "postgraduate" | "doctorate" | "any" | null;
  isFresherFriendly?: boolean;
  workArrangement: "remote" | "hybrid" | "onsite";
  employmentType: "full_time" | "part_time" | "contract" | "internship" | "freelance";
  experienceLevel: "entry" | "mid" | "senior" | "lead" | "executive";
  minSalary?: number | null;
  maxSalary?: number | null;
  salaryCurrency?: string;
  salaryVisible?: boolean;
  applicationType: "internal" | "external";
  sourceProvider: SourceProvider;
  sourceName: string;
  externalJobId: string;
  canonicalUrl: string;
  applyUrl?: string | null;
  publicationDate?: string | null;
  expiresAt?: string | null;
}

export interface JobProviderAdapter {
  providerId: SourceProvider;
  displayName: string;
  isConfigured(): boolean;
  fetchJobs(): Promise<NormalizedJobInput[]>;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
