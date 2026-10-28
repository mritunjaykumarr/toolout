"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type {
  FullCandidateProfileData,
  CandidateProfile,
  CandidateExperience,
  CandidateEducation,
  CandidateSkill,
  CandidateProject,
  CandidateResume,
  CandidatePreferences,
} from "@/types/candidate";
import {
  saveProfileBasicAction,
  saveExperienceAction,
  deleteExperienceAction,
  saveEducationAction,
  deleteEducationAction,
  saveSkillsAction,
  saveProjectAction,
  deleteProjectAction,
  savePreferencesAction,
  completeOnboardingAction,
} from "../actions";
import { Container, Card, Button, Input } from "@/components/ui";
import {
  User as UserIcon,
  Briefcase,
  GraduationCap,
  Sparkles,
  FolderGit2,
  FileCheck2,
  FileUp,
  Check,
  ChevronRight,
  ChevronLeft,
  Trash2,
  Plus,
  Loader2,
  CheckCircle,
  AlertCircle,
  Download,
  Eye,
  Lock,
  Globe,
} from "lucide-react";

interface WizardProps {
  user?: User;
  initialData: FullCandidateProfileData | null;
  userEmail: string;
  initialFullName: string;
}

const STEPS = [
  { id: 1, label: "Personal", icon: UserIcon },
  { id: 2, label: "Career Info", icon: Briefcase },
  { id: 3, label: "Experience", icon: Briefcase },
  { id: 4, label: "Education", icon: GraduationCap },
  { id: 5, label: "Skills & Projects", icon: Sparkles },
  { id: 6, label: "Preferences", icon: FolderGit2 },
  { id: 7, label: "Resume & Finish", icon: FileUp },
];

export function CandidateOnboardingWizard({
  initialData,
  userEmail,
  initialFullName,
}: WizardProps) {
  const router = useRouter();

  // Wizard state
  const initialStep = Math.min(
    Math.max(initialData?.profile?.onboarding_step || 1, 1),
    7
  );
  const [currentStep, setCurrentStep] = useState<number>(initialStep);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Profile fields state
  const [fullName, setFullName] = useState(initialData?.profile?.full_name || initialFullName || "");
  const [headline, setHeadline] = useState(initialData?.profile?.headline || "");
  const [phone, setPhone] = useState(initialData?.profile?.phone || "");
  const [city, setCity] = useState(initialData?.profile?.city || "");
  const [state, setState] = useState(initialData?.profile?.state || "");
  const [country] = useState(initialData?.profile?.country || "India");
  const [pinCode, setPinCode] = useState(initialData?.profile?.pin_code || "");
  const [linkedinUrl, setLinkedinUrl] = useState(initialData?.profile?.linkedin_url || "");
  const [portfolioUrl, setPortfolioUrl] = useState(initialData?.profile?.portfolio_url || "");
  const [githubUrl, setGithubUrl] = useState(initialData?.profile?.github_url || "");
  const [profileVisibility, setProfileVisibility] = useState<"public" | "employers_only" | "private">(
    initialData?.profile?.profile_visibility || "employers_only"
  );

  // Career Summary fields
  const [careerSummary, setCareerSummary] = useState(initialData?.profile?.career_summary || "");
  const [employmentStatus, setEmploymentStatus] = useState<"employed" | "unemployed" | "student" | "freelancer" | "notice_period">(
    initialData?.profile?.employment_status || "employed"
  );
  const [currentCompany, setCurrentCompany] = useState(initialData?.profile?.current_company || "");
  const [currentJobTitle, setCurrentJobTitle] = useState(initialData?.profile?.current_job_title || "");
  const [totalExpYears, setTotalExpYears] = useState(initialData?.profile?.experience_years ? String(initialData.profile.experience_years) : "0");
  const [noticePeriodDays, setNoticePeriodDays] = useState(
    initialData?.profile?.notice_period_days !== null && initialData?.profile?.notice_period_days !== undefined
      ? String(initialData.profile.notice_period_days)
      : "30"
  );
  const [currentSalary, setCurrentSalary] = useState(
    initialData?.profile?.current_salary ? String(initialData.profile.current_salary) : ""
  );
  const [expectedSalary, setExpectedSalary] = useState(
    initialData?.profile?.expected_salary ? String(initialData.profile.expected_salary) : ""
  );

  // Child collections
  const [experiences, setExperiences] = useState<CandidateExperience[]>(initialData?.experiences || []);
  const [education, setEducation] = useState<CandidateEducation[]>(initialData?.education || []);
  const [skills, setSkills] = useState<CandidateSkill[]>(initialData?.skills || []);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState<"beginner" | "intermediate" | "expert">("intermediate");
  const [projects, setProjects] = useState<CandidateProject[]>(initialData?.projects || []);
  const [resumes, setResumes] = useState<CandidateResume[]>(initialData?.resumes || []);

  // Preferences
  const [desiredTitles, setDesiredTitles] = useState<string>(
    initialData?.preferences?.desired_job_titles?.join(", ") || ""
  );
  const [preferredLocations, setPreferredLocations] = useState<string>(
    initialData?.preferences?.preferred_locations?.join(", ") || ""
  );
  const [workArrangement, setWorkArrangement] = useState<string[]>(
    initialData?.preferences?.work_arrangement || ["remote", "hybrid", "onsite"]
  );

  // Resume upload local state
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeTitleInput, setResumeTitleInput] = useState("");

  const clearAlerts = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  // --- Step 1 & 2: Save Profile ---
  const savePersonalAndCareer = async (stepTarget: number) => {
    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return false;
    }
    setSaving(true);
    clearAlerts();

    const profileData: Partial<CandidateProfile> = {
      full_name: fullName.trim(),
      headline: headline.trim() || null,
      phone: phone.trim() || null,
      city: city.trim() || null,
      state: state.trim() || null,
      country: country.trim() || "India",
      pin_code: pinCode.trim() || null,
      linkedin_url: linkedinUrl.trim() || null,
      portfolio_url: portfolioUrl.trim() || null,
      github_url: githubUrl.trim() || null,
      profile_visibility: profileVisibility,
      career_summary: careerSummary.trim() || null,
      employment_status: employmentStatus,
      current_company: currentCompany.trim() || null,
      current_job_title: currentJobTitle.trim() || null,
      experience_years: parseFloat(totalExpYears) || 0,
      total_experience_months: Math.round((parseFloat(totalExpYears) || 0) * 12),
      notice_period_days: parseInt(noticePeriodDays) || 0,
      current_salary: currentSalary ? parseFloat(currentSalary) : null,
      expected_salary: expectedSalary ? parseFloat(expectedSalary) : null,
      salary_currency: "INR",
    };

    const res = await saveProfileBasicAction(profileData, stepTarget);
    setSaving(false);
    if (!res.success) {
      setErrorMessage(res.error || "Failed to save profile.");
      return false;
    }
    return true;
  };

  // --- Step 3: Experience Handlers ---
  const addExperienceItem = () => {
    const newItem: CandidateExperience = {
      company_name: "",
      job_title: "",
      employment_type: "full_time",
      location_type: "onsite",
      start_date: new Date().toISOString().slice(0, 7) + "-01",
      is_current: true,
      responsibilities: "",
      technologies: [],
      project_links: [],
    };
    setExperiences([newItem, ...experiences]);
  };

  const removeExperienceItem = async (index: number) => {
    const item = experiences[index];
    if (item.id) {
      await deleteExperienceAction(item.id);
    }
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const saveAllExperiences = async () => {
    setSaving(true);
    clearAlerts();
    const updatedExperiences = [...experiences];
    for (let i = 0; i < updatedExperiences.length; i++) {
      const exp = updatedExperiences[i];
      if (!exp.company_name.trim() || !exp.job_title.trim() || !exp.start_date) {
        setErrorMessage("Please complete required company, title, and start dates for all work experiences.");
        setSaving(false);
        return false;
      }
      const res = await saveExperienceAction(exp);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to save work experience.");
        setSaving(false);
        return false;
      }
      if (res.id && !exp.id) {
        updatedExperiences[i] = { ...exp, id: res.id };
      }
    }
    setExperiences(updatedExperiences);
    await saveProfileBasicAction({}, 4);
    setSaving(false);
    return true;
  };

  // --- Step 4: Education Handlers ---
  const addEducationItem = () => {
    const newItem: CandidateEducation = {
      education_level: "Bachelors",
      degree: "B.Tech / B.E.",
      institution: "",
      start_date: "2020-08-01",
      end_date: "2024-05-31",
      is_current: false,
      grade_type: "cgpa",
      grade_value: "",
    };
    setEducation([newItem, ...education]);
  };

  const removeEducationItem = async (index: number) => {
    const item = education[index];
    if (item.id) {
      await deleteEducationAction(item.id);
    }
    setEducation(education.filter((_, i) => i !== index));
  };

  const saveAllEducation = async () => {
    setSaving(true);
    clearAlerts();
    const updatedEducation = [...education];
    for (let i = 0; i < updatedEducation.length; i++) {
      const edu = updatedEducation[i];
      if (!edu.institution.trim() || !edu.degree.trim()) {
        setErrorMessage("Please fill in institution and degree for all education entries.");
        setSaving(false);
        return false;
      }
      const res = await saveEducationAction(edu);
      if (!res.success) {
        setErrorMessage(res.error || "Failed to save education entry.");
        setSaving(false);
        return false;
      }
      if (res.id && !edu.id) {
        updatedEducation[i] = { ...edu, id: res.id };
      }
    }
    setEducation(updatedEducation);
    await saveProfileBasicAction({}, 5);
    setSaving(false);
    return true;
  };

  // --- Step 5: Skills & Projects Handlers ---
  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    const trimmed = newSkillName.trim();
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMessage("Skill already added.");
      return;
    }
    const newSkill: CandidateSkill = {
      name: trimmed,
      category: "technical",
      proficiency: newSkillLevel,
      is_primary: skills.length === 0,
    };
    setSkills([...skills, newSkill]);
    setNewSkillName("");
  };

  const handleRemoveSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleTogglePrimarySkill = (index: number) => {
    setSkills(
      skills.map((s, i) => (i === index ? { ...s, is_primary: !s.is_primary } : s))
    );
  };

  const addProjectItem = () => {
    const newProj: CandidateProject = {
      title: "",
      description: "",
      technologies: [],
      is_ongoing: false,
    };
    setProjects([newProj, ...projects]);
  };

  const removeProjectItem = async (index: number) => {
    const item = projects[index];
    if (item.id) {
      await deleteProjectAction(item.id);
    }
    setProjects(projects.filter((_, i) => i !== index));
  };

  const saveSkillsAndProjects = async () => {
    setSaving(true);
    clearAlerts();

    // 1. Save Skills
    const skillRes = await saveSkillsAction(skills);
    if (!skillRes.success) {
      setErrorMessage(skillRes.error || "Failed to save skills.");
      setSaving(false);
      return false;
    }

    // 2. Save Projects
    const updatedProjects = [...projects];
    for (let i = 0; i < updatedProjects.length; i++) {
      const proj = updatedProjects[i];
      if (proj.title.trim()) {
        const res = await saveProjectAction(proj);
        if (!res.success) {
          setErrorMessage(res.error || "Failed to save project.");
          setSaving(false);
          return false;
        }
        if (res.id && !proj.id) {
          updatedProjects[i] = { ...proj, id: res.id };
        }
      }
    }
    setProjects(updatedProjects);

    await saveProfileBasicAction({}, 6);
    setSaving(false);
    return true;
  };

  // --- Step 6: Preferences Handlers ---
  const savePreferences = async () => {
    setSaving(true);
    clearAlerts();

    const titlesArray = desiredTitles
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const locationsArray = preferredLocations
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);

    const prefData: CandidatePreferences = {
      desired_job_titles: titlesArray,
      desired_industries: [],
      desired_employment_types: ["full_time"],
      preferred_locations: locationsArray,
      relocation_preference: true,
      work_arrangement: workArrangement,
      expected_salary_min: currentSalary ? parseFloat(currentSalary) : null,
      expected_salary_max: expectedSalary ? parseFloat(expectedSalary) : null,
      salary_currency: "INR",
    };

    const res = await savePreferencesAction(prefData);
    if (!res.success) {
      setErrorMessage(res.error || "Failed to save job preferences.");
      setSaving(false);
      return false;
    }

    await saveProfileBasicAction({}, 7);
    setSaving(false);
    return true;
  };

  // --- Step 7: Resume Upload Handler ---
  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Resume file exceeds 10 MB limit.");
      return;
    }

    const validExtensions = [".pdf", ".doc", ".docx"];
    const hasValidExt = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
    if (!hasValidExt) {
      setErrorMessage("Only PDF, DOC, or DOCX resume formats are supported.");
      return;
    }

    setUploadingResume(true);
    clearAlerts();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", resumeTitleInput.trim() || file.name.replace(/\.[^/.]+$/, ""));
    formData.append("is_primary", resumes.length === 0 ? "true" : "false");

    try {
      const response = await fetch("/api/candidate/resume/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Failed to upload resume.");
      } else {
        setSuccessMessage("Resume uploaded successfully!");
        setResumes([data.resume, ...resumes.filter((r) => r.id !== data.resume.id)]);
        setResumeTitleInput("");
      }
    } catch {
      setErrorMessage("Network error occurred during resume upload.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  const handleMakePrimaryResume = async (resumeId: string) => {
    try {
      const res = await fetch(`/api/candidate/resume/${resumeId}`, {
        method: "PATCH",
      });
      if (res.ok) {
        setResumes(
          resumes.map((r) => ({
            ...r,
            is_primary: r.id === resumeId,
          }))
        );
        setSuccessMessage("Primary resume updated.");
      }
    } catch {
      setErrorMessage("Could not update primary resume.");
    }
  };

  const handleDeleteResume = async (resumeId: string) => {
    try {
      const res = await fetch(`/api/candidate/resume/${resumeId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setResumes(resumes.filter((r) => r.id !== resumeId));
        setSuccessMessage("Resume deleted.");
      }
    } catch {
      setErrorMessage("Could not delete resume.");
    }
  };

  // --- Final Step: Complete Wizard ---
  const handleFinalizeOnboarding = async () => {
    setSaving(true);
    clearAlerts();

    // Ensure profile basic info is up-to-date
    await saveProfileBasicAction({
      profile_visibility: profileVisibility,
    });

    const res = await completeOnboardingAction();
    setSaving(false);

    if (!res.success) {
      setErrorMessage(res.error || "Could not complete onboarding.");
      return;
    }

    router.push("/candidate?notice=onboarding_complete");
  };

  // --- Navigation Controls ---
  const handleNext = async () => {
    let success = false;
    if (currentStep === 1) success = await savePersonalAndCareer(2);
    else if (currentStep === 2) success = await savePersonalAndCareer(3);
    else if (currentStep === 3) success = await saveAllExperiences();
    else if (currentStep === 4) success = await saveAllEducation();
    else if (currentStep === 5) success = await saveSkillsAndProjects();
    else if (currentStep === 6) success = await savePreferences();
    else if (currentStep === 7) {
      await handleFinalizeOnboarding();
      return;
    }

    if (success && currentStep < 7) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      clearAlerts();
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <Container size="lg" className="max-w-4xl">
      {/* Header Wizard Banner */}
      <div className="mb-8 text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
          <Sparkles className="w-3.5 h-3.5" />
          Naukri & Indeed Standard Candidate Profile
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Complete Your Candidate Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          High-performing profiles receive 4x more employer interview invitations. Step {currentStep} of 7.
        </p>
      </div>

      {/* Wizard Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-1 bg-blue-600 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          />

          {STEPS.map((step) => {
            const isCompleted = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            const Icon = step.icon;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (step.id <= currentStep) setCurrentStep(step.id);
                }}
                className={`relative z-10 flex flex-col items-center group focus:outline-none`}
              >
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                    isCompleted
                      ? "bg-blue-600 text-white"
                      : isCurrent
                      ? "bg-blue-600 ring-4 ring-blue-100 dark:ring-blue-950 text-white"
                      : "bg-white dark:bg-slate-900 text-slate-400 border border-slate-300 dark:border-slate-700"
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
                </div>
                <span
                  className={`mt-1.5 hidden sm:block text-xs font-medium transition-colors ${
                    isCurrent
                      ? "text-blue-600 dark:text-blue-400 font-semibold"
                      : isCompleted
                      ? "text-slate-800 dark:text-slate-200"
                      : "text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification Alerts */}
      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-3 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
          <div>{errorMessage}</div>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600 mt-0.5" />
          <div>{successMessage}</div>
        </div>
      )}

      {/* Main Wizard Card */}
      <Card className="p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* ======================================================== */}
        {/* STEP 1: Personal Details                                 */}
        {/* ======================================================== */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Personal Information</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Provide your primary contact and location details for recruiters.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address (Verified)
                </label>
                <Input value={userEmail} disabled className="bg-slate-50 dark:bg-slate-800 opacity-80" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Phone Number
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current City
                </label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru / Mumbai"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  State / Region
                </label>
                <Input
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Karnataka"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Pin / Postal Code
                </label>
                <Input
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="e.g. 560001"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Social & Portfolio Links</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">LinkedIn Profile</label>
                  <Input
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">GitHub / Code</label>
                  <Input
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Portfolio Website</label>
                  <Input
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://portfolio.me"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 2: Career Info & Summary                            */}
        {/* ======================================================== */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Professional Headline & Summary</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sum up your key strengths, current employment status, and notice period.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Professional Headline
              </label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Senior Full-Stack Engineer | React, Node.js & Distributed Systems"
              />
              <p className="text-[11px] text-slate-400 mt-1">Appears right under your name in search results.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Employment Status
                </label>
                <select
                  value={employmentStatus}
                  onChange={(e) =>
                    setEmploymentStatus(
                      e.target.value as "employed" | "unemployed" | "student" | "freelancer" | "notice_period"
                    )
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="employed">Currently Employed</option>
                  <option value="notice_period">Serving Notice Period</option>
                  <option value="unemployed">Available / Actively Looking</option>
                  <option value="student">Student / Fresher</option>
                  <option value="freelancer">Freelancer / Independent</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Total Experience (Years)
                </label>
                <Input
                  type="number"
                  step="0.5"
                  min="0"
                  value={totalExpYears}
                  onChange={(e) => setTotalExpYears(e.target.value)}
                  placeholder="e.g. 4.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Notice Period (Days)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={noticePeriodDays}
                  onChange={(e) => setNoticePeriodDays(e.target.value)}
                  placeholder="e.g. 15, 30, 60"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Company / Employer
                </label>
                <Input
                  value={currentCompany}
                  onChange={(e) => setCurrentCompany(e.target.value)}
                  placeholder="e.g. Infosys / Razorpay"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Job Title
                </label>
                <Input
                  value={currentJobTitle}
                  onChange={(e) => setCurrentJobTitle(e.target.value)}
                  placeholder="e.g. Lead Software Engineer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Current Annual CTC (INR ₹)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={currentSalary}
                  onChange={(e) => setCurrentSalary(e.target.value)}
                  placeholder="e.g. 1800000"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Expected Annual CTC (INR ₹)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={expectedSalary}
                  onChange={(e) => setExpectedSalary(e.target.value)}
                  placeholder="e.g. 2400000"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Career Summary
              </label>
              <textarea
                rows={4}
                value={careerSummary}
                onChange={(e) => setCareerSummary(e.target.value)}
                placeholder="Highlight your notable milestones, domain expertise, and core strengths..."
                className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 3: Work Experience                                  */}
        {/* ======================================================== */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Work Experience</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add your past and present employment roles in chronological order.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addExperienceItem} className="gap-1.5">
                <Plus className="w-4 h-4" />
                Add Position
              </Button>
            </div>

            {experiences.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
                <Briefcase className="w-10 h-10 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No experience added yet</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  If you are a fresher, you may skip this step by clicking Next. Otherwise, add your current or past position.
                </p>
                <Button type="button" variant="primary" size="sm" onClick={addExperienceItem} className="gap-1.5 mt-2">
                  <Plus className="w-4 h-4" />
                  Add Position
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {experiences.map((exp, index) => (
                  <div
                    key={index}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-4 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Position #{index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeExperienceItem(index)}
                        className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Company Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={exp.company_name}
                          onChange={(e) => {
                            const updated = [...experiences];
                            updated[index].company_name = e.target.value;
                            setExperiences(updated);
                          }}
                          placeholder="e.g. Google India"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Job Title <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={exp.job_title}
                          onChange={(e) => {
                            const updated = [...experiences];
                            updated[index].job_title = e.target.value;
                            setExperiences(updated);
                          }}
                          placeholder="e.g. Software Engineer"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Employment Type
                        </label>
                        <select
                          value={exp.employment_type}
                          onChange={(e) => {
                            const updated = [...experiences];
                            updated[index].employment_type = e.target.value as "full_time" | "part_time" | "contract" | "internship" | "freelance";
                            setExperiences(updated);
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                        >
                          <option value="full_time">Full Time</option>
                          <option value="part_time">Part Time</option>
                          <option value="contract">Contract</option>
                          <option value="internship">Internship</option>
                          <option value="freelance">Freelance</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Work Setting
                        </label>
                        <select
                          value={exp.location_type}
                          onChange={(e) => {
                            const updated = [...experiences];
                            updated[index].location_type = e.target.value as "onsite" | "hybrid" | "remote";
                            setExperiences(updated);
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                        >
                          <option value="onsite">On-site</option>
                          <option value="hybrid">Hybrid</option>
                          <option value="remote">Remote</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Start Date <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="date"
                          value={exp.start_date}
                          onChange={(e) => {
                            const updated = [...experiences];
                            updated[index].start_date = e.target.value;
                            setExperiences(updated);
                          }}
                          required
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">End Date</label>
                          <label className="flex items-center gap-1.5 text-xs text-blue-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={exp.is_current}
                              onChange={(e) => {
                                const updated = [...experiences];
                                updated[index].is_current = e.target.checked;
                                if (e.target.checked) updated[index].end_date = null;
                                setExperiences(updated);
                              }}
                              className="rounded border-slate-300"
                            />
                            Currently Working Here
                          </label>
                        </div>
                        <Input
                          type="date"
                          disabled={exp.is_current}
                          value={exp.end_date || ""}
                          onChange={(e) => {
                            const updated = [...experiences];
                            updated[index].end_date = e.target.value;
                            setExperiences(updated);
                          }}
                          className={exp.is_current ? "opacity-50" : ""}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Key Responsibilities & Achievements
                      </label>
                      <textarea
                        rows={3}
                        value={exp.responsibilities || ""}
                        onChange={(e) => {
                          const updated = [...experiences];
                          updated[index].responsibilities = e.target.value;
                          setExperiences(updated);
                        }}
                        placeholder="Bullet points describing your technical contributions, scope, and metrics..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 4: Education                                        */}
        {/* ======================================================== */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Education & Qualifications</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add highest degrees, institutions, and academic grades.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addEducationItem} className="gap-1.5">
                <Plus className="w-4 h-4" />
                Add Education
              </Button>
            </div>

            {education.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
                <GraduationCap className="w-10 h-10 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No education entries yet</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Listing your graduation details helps employers filter candidates by educational criteria.
                </p>
                <Button type="button" variant="primary" size="sm" onClick={addEducationItem} className="gap-1.5 mt-2">
                  <Plus className="w-4 h-4" />
                  Add Degree / Diploma
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {education.map((edu, index) => (
                  <div
                    key={index}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Qualification #{index + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeEducationItem(index)}
                        className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Education Level
                        </label>
                        <select
                          value={edu.education_level}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].education_level = e.target.value;
                            setEducation(updated);
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                        >
                          <option value="Doctorate">Doctorate / Ph.D.</option>
                          <option value="Masters">Masters / Post Graduation</option>
                          <option value="Bachelors">Bachelors / Graduation</option>
                          <option value="Diploma">Diploma / Certification</option>
                          <option value="High School">Higher Secondary / 12th</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Degree / Course <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].degree = e.target.value;
                            setEducation(updated);
                          }}
                          placeholder="e.g. B.Tech Computer Science"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Institution / College <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={edu.institution}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].institution = e.target.value;
                            setEducation(updated);
                          }}
                          placeholder="e.g. IIT Delhi / Delhi University"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Board / University
                        </label>
                        <Input
                          value={edu.board_or_university || ""}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].board_or_university = e.target.value;
                            setEducation(updated);
                          }}
                          placeholder="e.g. Autonomous / CBSE"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Graduation Year / End Date
                        </label>
                        <Input
                          type="date"
                          value={edu.end_date || ""}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].end_date = e.target.value;
                            setEducation(updated);
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          CGPA / Percentage / Grade
                        </label>
                        <Input
                          value={edu.grade_value || ""}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].grade_value = e.target.value;
                            setEducation(updated);
                          }}
                          placeholder="e.g. 8.5 CGPA or 85%"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 5: Skills & Projects                                */}
        {/* ======================================================== */}
        {currentStep === 5 && (
          <div className="space-y-8">
            {/* Skills Section */}
            <div className="space-y-4">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Skills & Proficiencies</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tag your strongest technical and soft skills. Star your top 3 primary skills.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Type a skill (e.g. TypeScript, React, SQL, Kubernetes)..."
                  className="flex-1"
                />
                <select
                  value={newSkillLevel}
                  onChange={(e) =>
                    setNewSkillLevel(e.target.value as "beginner" | "intermediate" | "expert")
                  }
                  className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="intermediate">Intermediate</option>
                  <option value="expert">Expert</option>
                  <option value="beginner">Beginner</option>
                </select>
                <Button type="button" variant="primary" size="sm" onClick={handleAddSkill} className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  Add Skill
                </Button>
              </div>

              {/* Skills Tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {skills.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No skills added yet. Add at least 3 skills.</p>
                ) : (
                  skills.map((skill, index) => (
                    <span
                      key={index}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        skill.is_primary
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleTogglePrimarySkill(index)}
                        title={skill.is_primary ? "Primary skill" : "Click to set as primary"}
                        className="hover:scale-110"
                      >
                        {skill.is_primary ? "★" : "☆"}
                      </button>
                      <span>{skill.name}</span>
                      <span className="opacity-70 text-[10px] capitalize">({skill.proficiency})</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(index)}
                        className="hover:text-red-300 ml-1 text-sm font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Projects Section */}
            <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Notable Projects</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Showcase open-source libraries, production apps, or client projects.
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addProjectItem} className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  Add Project
                </Button>
              </div>

              {projects.length > 0 && (
                <div className="space-y-4">
                  {projects.map((proj, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-600">Project #{index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeProjectItem(index)}
                          className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Project Title
                          </label>
                          <Input
                            value={proj.title}
                            onChange={(e) => {
                              const updated = [...projects];
                              updated[index].title = e.target.value;
                              setProjects(updated);
                            }}
                            placeholder="e.g. Distributed Task Queue"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Live URL / Demo Link
                          </label>
                          <Input
                            value={proj.live_url || ""}
                            onChange={(e) => {
                              const updated = [...projects];
                              updated[index].live_url = e.target.value;
                              setProjects(updated);
                            }}
                            placeholder="https://..."
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Project Summary & Tech Stack
                        </label>
                        <textarea
                          rows={2}
                          value={proj.description || ""}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].description = e.target.value;
                            setProjects(updated);
                          }}
                          placeholder="What did you build and which technologies were used?"
                          className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 6: Job Preferences & Visibility                     */}
        {/* ======================================================== */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Job Search Preferences</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Specify your ideal career opportunities, preferred locations, and work formats.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Desired Job Titles (Comma-separated)
                </label>
                <Input
                  value={desiredTitles}
                  onChange={(e) => setDesiredTitles(e.target.value)}
                  placeholder="e.g. Senior Software Engineer, Full Stack Lead, Frontend Architect"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Preferred Job Locations (Comma-separated)
                </label>
                <Input
                  value={preferredLocations}
                  onChange={(e) => setPreferredLocations(e.target.value)}
                  placeholder="e.g. Bengaluru, Hyderabad, Pune, Remote"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Work Arrangement
                </label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { id: "remote", label: "Remote (Work from home)" },
                    { id: "hybrid", label: "Hybrid" },
                    { id: "onsite", label: "On-site / In Office" },
                  ].map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        workArrangement.includes(item.id)
                          ? "bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-950/40 dark:border-blue-600 dark:text-blue-300"
                          : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={workArrangement.includes(item.id)}
                        onChange={(e) => {
                          if (e.target.checked) setWorkArrangement([...workArrangement, item.id]);
                          else setWorkArrangement(workArrangement.filter((w) => w !== item.id));
                        }}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Profile Privacy & Visibility</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: "employers_only",
                      title: "Verified Employers Only",
                      desc: "Visible to verified hiring teams and recruiters.",
                      icon: Eye,
                    },
                    {
                      id: "public",
                      title: "Public Profile",
                      desc: "Visible to all visitors and Google search indexing.",
                      icon: Globe,
                    },
                    {
                      id: "private",
                      title: "Strictly Private",
                      desc: "Only visible when you explicitly submit an application.",
                      icon: Lock,
                    },
                  ].map((vis) => {
                    const Icon = vis.icon;
                    return (
                      <div
                        key={vis.id}
                        onClick={() =>
                          setProfileVisibility(vis.id as "public" | "employers_only" | "private")
                        }
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          profileVisibility === vis.id
                            ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500/20 dark:bg-blue-950/40 dark:border-blue-600"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">{vis.title}</h4>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{vis.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 7: Resume Upload & Final Review                     */}
        {/* ======================================================== */}
        {currentStep === 7 && (
          <div className="space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Upload Resume & Finish</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your resume will be stored privately in encrypted Cloudflare R2 object storage.
              </p>
            </div>

            {/* Resume Upload Form */}
            <div className="p-6 rounded-xl border border-dashed border-blue-300 dark:border-blue-800/60 bg-blue-50/30 dark:bg-blue-950/20 text-center space-y-4">
              <FileUp className="w-10 h-10 text-blue-600 mx-auto" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Upload PDF, DOC, or DOCX Resume (Max 10 MB)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Stored securely with private credentials and signed download URLs.
                </p>
              </div>

              <div className="max-w-xs mx-auto space-y-3">
                <Input
                  value={resumeTitleInput}
                  onChange={(e) => setResumeTitleInput(e.target.value)}
                  placeholder="Resume Title (e.g. Software Lead Resume 2026)"
                  className="text-xs"
                />

                <label className="inline-block">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    disabled={uploadingResume}
                    onChange={handleResumeFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={uploadingResume}
                    className="gap-1.5 cursor-pointer"
                    onClick={(e) => {
                      (e.currentTarget.previousElementSibling as HTMLInputElement)?.click();
                    }}
                  >
                    {uploadingResume ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Encrypting & Uploading to R2...
                      </>
                    ) : (
                      <>
                        <FileUp className="w-4 h-4" />
                        Choose Resume File
                      </>
                    )}
                  </Button>
                </label>
              </div>
            </div>

            {/* Uploaded Resumes List */}
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Your Uploaded Resumes</h3>
              {resumes.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No resume attached yet. Upload a resume above to enable 1-click applications.
                </p>
              ) : (
                <div className="space-y-2">
                  {resumes.map((resume) => (
                    <div
                      key={resume.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600">
                          <FileCheck2 className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              {resume.resume_title}
                            </h4>
                            {resume.is_primary && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                Primary Resume
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {resume.file_name} • {(resume.file_size_bytes / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!resume.is_primary && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => resume.id && handleMakePrimaryResume(resume.id)}
                            className="text-xs h-8"
                          >
                            Set Primary
                          </Button>
                        )}
                        <a
                          href={`/api/candidate/resume/download/${resume.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                          title="Download Resume"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => resume.id && handleDeleteResume(resume.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                          title="Delete Resume"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* Footer Navigation Buttons                                */}
        {/* ======================================================== */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6 mt-8">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleBack}
            disabled={currentStep === 1 || saving}
            className="gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:inline">
              Step {currentStep} of {STEPS.length}
            </span>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleNext}
              disabled={saving || uploadingResume}
              className="gap-1.5 min-w-[120px]"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : currentStep === 7 ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Finish & View Dashboard
                </>
              ) : (
                <>
                  Save & Continue
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </Container>
  );
}
