export interface CandidateProfile {
  user_id: string;
  full_name: string | null;
  headline: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  pin_code: string | null;
  experience_years: number | null;
  primary_role: string | null;
  skills: string[];
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  github_url: string | null;
  career_summary: string | null;
  total_experience_months: number;
  employment_status: "employed" | "unemployed" | "student" | "freelancer" | "notice_period" | null;
  current_company: string | null;
  current_job_title: string | null;
  notice_period_days: number | null;
  current_salary: number | null;
  expected_salary: number | null;
  salary_currency: string;
  pay_period: "yearly" | "monthly" | "hourly";
  career_gap_reason: string | null;
  profile_visibility: "public" | "employers_only" | "private";
  onboarding_completed: boolean;
  onboarding_step: number;
  created_at?: string;
  updated_at?: string;
}

export interface CandidateExperience {
  id?: string;
  user_id?: string;
  company_name: string;
  job_title: string;
  department?: string | null;
  industry?: string | null;
  employment_type: "full_time" | "part_time" | "contract" | "internship" | "freelance";
  work_location?: string | null;
  location_type: "onsite" | "hybrid" | "remote";
  start_date: string; // YYYY-MM-DD
  end_date?: string | null; // YYYY-MM-DD
  is_current: boolean;
  responsibilities?: string | null;
  technologies: string[];
  project_links: string[];
  order_index?: number;
}

export interface CandidateEducation {
  id?: string;
  user_id?: string;
  education_level: string; // e.g. "Bachelors", "Masters", "Doctorate", "Diploma", "High School"
  degree: string;
  specialization?: string | null;
  institution: string;
  board_or_university?: string | null;
  start_date?: string | null; // YYYY-MM-DD
  end_date?: string | null; // YYYY-MM-DD
  is_current: boolean;
  grade_type?: "percentage" | "cgpa" | "gpa" | "grade" | null;
  grade_value?: string | null;
  order_index?: number;
}

export interface CandidateSkill {
  id?: string;
  user_id?: string;
  name: string;
  category: "technical" | "soft";
  proficiency?: "beginner" | "intermediate" | "expert" | null;
  years_experience?: number | null;
  is_primary: boolean;
}

export interface CandidateProject {
  id?: string;
  user_id?: string;
  title: string;
  description?: string | null;
  role?: string | null;
  technologies: string[];
  live_url?: string | null;
  github_url?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_ongoing: boolean;
}

export interface CandidateCertification {
  id?: string;
  user_id?: string;
  name: string;
  issuing_organization: string;
  issue_date?: string | null;
  expiration_date?: string | null;
  does_not_expire: boolean;
  credential_id?: string | null;
  credential_url?: string | null;
}

export interface CandidateResume {
  id?: string;
  user_id?: string;
  r2_object_key: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  resume_title: string;
  is_primary: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CandidatePreferences {
  user_id?: string;
  desired_job_titles: string[];
  desired_industries: string[];
  desired_employment_types: string[];
  preferred_locations: string[];
  relocation_preference: boolean;
  work_arrangement: string[];
  expected_salary_min?: number | null;
  expected_salary_max?: number | null;
  salary_currency: string;
  available_from?: string | null;
}

export interface FullCandidateProfileData {
  profile: CandidateProfile | null;
  experiences: CandidateExperience[];
  education: CandidateEducation[];
  skills: CandidateSkill[];
  projects: CandidateProject[];
  certifications: CandidateCertification[];
  resumes: CandidateResume[];
  preferences: CandidatePreferences | null;
}
