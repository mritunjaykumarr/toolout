/**
 * Validates and sanitizes file names for storage keys.
 * Strips directory traversal paths, control characters, and keeps safe filename extensions.
 */
export function sanitizeFileName(name: string): string {
  // Strip any directory traversal paths
  const baseName = name.replace(/^.*[\\/]/, "");
  return baseName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
}

const ALLOWED_RESUME_EXTENSIONS = [".pdf", ".doc", ".docx"];
const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateResumeFile(file: { name: string; size: number }): { valid: boolean; error?: string } {
  if (!file || !file.name) {
    return { valid: false, error: "Please select a valid resume file." };
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_RESUME_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return { valid: false, error: "Only PDF, DOC, or DOCX formats are supported." };
  }

  if (file.size <= 0) {
    return { valid: false, error: "File appears empty." };
  }

  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10 MB maximum limit (size: ${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  return { valid: true };
}

/**
 * Calculates candidate profile completion percentage based on Naukri/Indeed criteria.
 */
export function calculateProfileCompletion(data: {
  profile?: {
    full_name?: string | null;
    headline?: string | null;
    phone?: string | null;
    city?: string | null;
    career_summary?: string | null;
    employment_status?: string | null;
  } | null;
  experiences?: Array<unknown>;
  education?: Array<unknown>;
  skills?: Array<unknown>;
  projects?: Array<unknown>;
  resumes?: Array<unknown>;
  preferences?: {
    desired_job_titles?: string[];
    preferred_locations?: string[];
  } | null;
}): number {
  let score = 0;

  // 1. Basic & Contact (20%)
  if (data.profile?.full_name && data.profile?.phone && data.profile?.city) {
    score += 20;
  } else if (data.profile?.full_name) {
    score += 10;
  }

  // 2. Headline & Summary (15%)
  if (data.profile?.headline && data.profile?.career_summary) {
    score += 15;
  } else if (data.profile?.headline || data.profile?.career_summary) {
    score += 8;
  }

  // 3. Work Experience (20%)
  if (data.experiences && data.experiences.length > 0) {
    score += 20;
  } else if (data.profile?.employment_status === "student") {
    // Freshers/Students get partial experience credit
    score += 10;
  }

  // 4. Education (15%)
  if (data.education && data.education.length > 0) {
    score += 15;
  }

  // 5. Skills (10%)
  if (data.skills && data.skills.length >= 3) {
    score += 10;
  } else if (data.skills && data.skills.length > 0) {
    score += 5;
  }

  // 6. Resume Attached (10%)
  if (data.resumes && data.resumes.length > 0) {
    score += 10;
  }

  // 7. Preferences (10%)
  if (
    data.preferences?.desired_job_titles &&
    data.preferences.desired_job_titles.length > 0 &&
    data.preferences.preferred_locations &&
    data.preferences.preferred_locations.length > 0
  ) {
    score += 10;
  } else if (data.preferences?.desired_job_titles && data.preferences.desired_job_titles.length > 0) {
    score += 5;
  }

  return Math.min(100, score);
}

/**
 * Validates date ranges for work experience and education.
 */
export function validateDateRange(
  startDateStr: string,
  endDateStr: string | null | undefined,
  isCurrent: boolean
): { isValid: boolean; error?: string } {
  if (!startDateStr) {
    return { isValid: false, error: "Start date is required." };
  }

  const start = new Date(startDateStr);
  if (isNaN(start.getTime())) {
    return { isValid: false, error: "Start date format is invalid." };
  }

  if (isCurrent) {
    return { isValid: true };
  }

  if (!endDateStr) {
    return { isValid: false, error: "End date is required when not currently active." };
  }

  const end = new Date(endDateStr);
  if (isNaN(end.getTime())) {
    return { isValid: false, error: "End date format is invalid." };
  }

  if (end < start) {
    return { isValid: false, error: "End date cannot precede start date." };
  }

  return { isValid: true };
}
