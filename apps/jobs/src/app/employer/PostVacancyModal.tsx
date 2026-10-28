"use client";

import React, { useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { ALL_JOB_CATEGORIES, QUALIFICATION_LEVELS, MAJOR_INDIAN_STATES } from "@/lib/jobs/categories";
import { createEmployerVacancyAction, type CreateVacancyInput } from "./actions";
import { Plus, X, Loader2, CheckCircle2, AlertCircle, Briefcase } from "lucide-react";
import type { WorkArrangement, EmploymentType, ExperienceLevel } from "@/types/job";

export function PostVacancyModal({
  isOpen,
  onClose,
  companyName,
}: {
  isOpen: boolean;
  onClose: () => void;
  companyName: string;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [responsibilities, setResponsibilities] = useState("");
  const [location, setLocation] = useState("");
  const [state, setState] = useState("all");
  const [category, setCategory] = useState(ALL_JOB_CATEGORIES[0].slug);
  const [subcategory, setSubcategory] = useState("");
  const [workArrangement, setWorkArrangement] = useState<WorkArrangement>("hybrid");
  const [employmentType, setEmploymentType] = useState<EmploymentType>("full_time");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>("mid");
  const [qualification, setQualification] = useState<string>("graduate");
  const [isFresher, setIsFresher] = useState(false);
  const [minSalary, setMinSalary] = useState("");
  const [maxSalary, setMaxSalary] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [applicationType, setApplicationType] = useState<"internal" | "external">("internal");
  const [applyUrl, setApplyUrl] = useState("");

  if (!isOpen) return null;

  const currentCategoryObj = ALL_JOB_CATEGORIES.find((c) => c.slug === category);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const input: CreateVacancyInput = {
      title,
      description,
      requirements: requirements || undefined,
      responsibilities: responsibilities || undefined,
      location,
      state: state !== "all" ? state : undefined,
      category,
      subcategory: subcategory || undefined,
      workArrangement,
      employmentType,
      experienceLevel,
      qualificationLevel: qualification !== "all" ? (qualification as any) : undefined,
      isFresherFriendly: isFresher,
      minSalary: minSalary ? parseInt(minSalary, 10) : undefined,
      maxSalary: maxSalary ? parseInt(maxSalary, 10) : undefined,
      skills,
      applicationType,
      applyUrl: applicationType === "external" ? applyUrl : undefined,
    };

    const res = await createEmployerVacancyAction(input);
    setSaving(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        onClose();
        window.location.reload();
      }, 1500);
    } else {
      setError(res.error || "Failed to publish vacancy.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <Card className="max-w-2xl w-full p-6 sm:p-8 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Publish New Vacancy
              </h2>
              <p className="text-xs text-slate-500">
                Posting for: <strong>{companyName}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold">Vacancy submitted successfully! Refreshing...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Job Title */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Job Title *
            </label>
            <Input
              required
              placeholder="e.g. Mechanical Engineer, Senior Financial Analyst, React Developer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Industry Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Industry Category *
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setSubcategory("");
                }}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {ALL_JOB_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Subcategory
              </label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="">Select Subcategory (Optional)</option>
                {currentCategoryObj?.subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location & State */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                City / Location *
              </label>
              <Input
                required
                placeholder="e.g. Mumbai, Bengaluru, Pune, Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                State / Region
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {MAJOR_INDIAN_STATES.map((s) => (
                  <option key={s} value={s === "All States" ? "all" : s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Work Mode & Employment Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Work Mode
              </label>
              <select
                value={workArrangement}
                onChange={(e) => setWorkArrangement(e.target.value as WorkArrangement)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
                <option value="onsite">On-Site</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Employment Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship / Trainee</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="entry">Entry / Fresher</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
                <option value="executive">Executive</option>
              </select>
            </div>
          </div>

          {/* Qualification & Fresher Check */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Minimum Qualification
              </label>
              <select
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {QUALIFICATION_LEVELS.filter((q) => q.id !== "all").map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-3">
              <input
                type="checkbox"
                id="fresherFriendlyModal"
                checked={isFresher}
                onChange={(e) => setIsFresher(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
              />
              <label htmlFor="fresherFriendlyModal" className="font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                Fresher Friendly (0 Experience accepted)
              </label>
            </div>
          </div>

          {/* Compensation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Min Annual Salary (INR)
              </label>
              <Input
                type="number"
                placeholder="e.g. 600000"
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Max Annual Salary (INR)
              </label>
              <Input
                type="number"
                placeholder="e.g. 1200000"
                value={maxSalary}
                onChange={(e) => setMaxSalary(e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Job Description *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Outline role objectives, day-to-day work, and team structure..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Requirements & Responsibilities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Requirements
              </label>
              <textarea
                rows={3}
                placeholder="Degree, years of experience, specific tool proficiency..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Responsibilities
              </label>
              <textarea
                rows={3}
                placeholder="Key deliverables and primary duties..."
                value={responsibilities}
                onChange={(e) => setResponsibilities(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Skills (comma-separated)
            </label>
            <Input
              placeholder="e.g. AutoCAD, Financial Analysis, SolidWorks, React"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
            />
          </div>

          {/* Application Method */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl space-y-2">
            <label className="block font-semibold text-slate-700 dark:text-slate-200">
              Application Method
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="appType"
                  value="internal"
                  checked={applicationType === "internal"}
                  onChange={() => setApplicationType("internal")}
                />
                <span>ToolOut 1-Click Apply (Receive candidate profiles & resumes)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="appType"
                  value="external"
                  checked={applicationType === "external"}
                  onChange={() => setApplicationType("external")}
                />
                <span>External Careers URL</span>
              </label>
            </div>
            {applicationType === "external" && (
              <Input
                type="url"
                placeholder="https://company.com/careers/apply/123"
                value={applyUrl}
                onChange={(e) => setApplyUrl(e.target.value)}
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  Publishing Vacancy...
                </>
              ) : (
                "Publish Vacancy"
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
