export type ApplicationMethod = "internal" | "external" | "both";
export type WorkArrangement = "remote" | "hybrid" | "onsite";
export type EmploymentType = "full_time" | "part_time" | "contract" | "internship" | "freelance";
export type ExperienceLevel = "entry" | "mid" | "senior" | "lead" | "executive";
export type JobStatus = "draft" | "active" | "paused" | "expired" | "closed";
export type SourceProvider = "internal" | "arbeitnow" | "remoteok" | "remotive" | "corporate_feed" | "manual_import";
export type ApplicationStatus = 
  | "submitted" 
  | "reviewing" 
  | "under_review" 
  | "shortlisted" 
  | "interview" 
  | "rejected" 
  | "hired" 
  | "withdrawn" 
  | "external_clicked";

export interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  website_url: string | null;
  careers_url: string | null;
  description: string | null;
  headquarters: string | null;
  company_size: string | null;
  industry: string | null;
  verification_status: "unverified" | "pending" | "verified" | "rejected";
  application_method: ApplicationMethod;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  company_id: string | null;
  employer_user_id?: string | null;
  title: string;
  slug: string;
  description: string;
  requirements: string | null;
  responsibilities: string | null;
  skills: string[];
  location: string;
  work_arrangement: WorkArrangement;
  employment_type: EmploymentType;
  category?: string | null;
  subcategory?: string | null;
  qualification_level?: "10th_pass" | "12th_pass" | "diploma" | "graduate" | "postgraduate" | "doctorate" | "any" | null;
  is_fresher_friendly?: boolean;
  state?: string | null;
  experience_level: ExperienceLevel;
  min_salary: number | null;
  max_salary: number | null;
  salary_currency: string;
  salary_visible: boolean;
  application_type: "internal" | "external";
  source_provider: SourceProvider;
  source_name: string;
  external_job_id: string | null;
  canonical_url: string | null;
  apply_url: string | null;
  last_verified_at: string;
  status: JobStatus;
  is_featured?: boolean;
  featured_until?: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  
  // Joined relation fields
  company?: Company | null;
}

export interface JobApplication {
  id: string;
  job_id: string;
  user_id: string;
  resume_id: string | null;
  application_type: "internal" | "external_click";
  status: ApplicationStatus;
  candidate_email: string | null;
  candidate_name: string | null;
  cover_note: string | null;
  hiring_notes?: string | null;
  applied_at: string;
  external_redirected_at: string | null;
  updated_at: string;
  
  // Joined relation fields
  job?: Job | null;
}

export interface JobReport {
  id: string;
  job_id: string;
  reporter_user_id: string | null;
  reason: string;
  details?: string | null;
  status: "pending" | "investigating" | "resolved" | "dismissed";
  action_taken?: string | null;
  resolved_by?: string | null;
  created_at: string;
  updated_at: string;
  job?: Job | null;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, any>;
  ip_address?: string | null;
  created_at: string;
}

export interface InAppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  link_url?: string | null;
  type: "info" | "application_status" | "employer_action" | "moderation" | "alert";
  is_read: boolean;
  created_at: string;
}

export interface JobFilterParams {
  query?: string;
  company?: string;
  location?: string;
  state?: string;
  category?: string;
  subcategory?: string;
  qualification?: string;
  isFresherFriendly?: boolean;
  minSalary?: number;
  workArrangement?: WorkArrangement | "all";
  employmentType?: EmploymentType | "all";
  experienceLevel?: ExperienceLevel | "all";
  source?: SourceProvider | "all";
  page?: number;
  pageSize?: number;
}
