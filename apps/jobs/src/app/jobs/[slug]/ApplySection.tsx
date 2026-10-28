"use client";

import * as React from "react";
import Link from "next/link";
import { Button, Card, Badge } from "@/components/ui";
import {
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
} from "lucide-react";
import type { Job } from "@/types/job";
import type { CandidateResume } from "@/types/candidate";
import { applyInternalAction, trackExternalApplyAction } from "@/app/jobs/actions";

interface ApplySectionProps {
  job: Job;
  user: { id: string; email?: string } | null;
  resumes: CandidateResume[];
  alreadyApplied: boolean;
}

export function ApplySection({ job, user, resumes, alreadyApplied: initialApplied }: ApplySectionProps) {
  const [selectedResumeId, setSelectedResumeId] = React.useState<string>(
    resumes.find((r) => r.is_primary)?.id || resumes[0]?.id || ""
  );
  const [coverNote, setCoverNote] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [applied, setApplied] = React.useState(initialApplied);
  const [error, setError] = React.useState<string | null>(null);

  const isInternal = job.application_type === "internal";

  // Handle 1-Click Internal Apply
  const handleInternalApply = async () => {
    if (!user) return;
    if (!selectedResumeId) {
      setError("Please select or upload a resume to submit your application.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await applyInternalAction(job.id, selectedResumeId, coverNote);
      if (res.success) {
        setApplied(true);
      } else {
        setError(res.error || "Failed to submit application. Please try again.");
      }
    } catch {
      setError("An unexpected network error occurred while submitting.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle External Portal Application
  const handleExternalApply = async () => {
    const destination = job.apply_url || job.canonical_url;
    if (!destination) return;

    // Track click asynchronously
    trackExternalApplyAction(job.id, destination).catch(() => {});
    window.open(destination, "_blank", "noopener,noreferrer");
  };

  // 1. Success State (Already Applied)
  if (applied) {
    return (
      <Card className="p-6 bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 space-y-3">
        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          Application Successfully Submitted
        </div>
        <p className="text-xs text-emerald-700 dark:text-emerald-400">
          Your saved profile snapshot and resume have been securely delivered. You can track application status in your Candidate Workspace.
        </p>
        <Link href="/candidate/applications">
          <Button variant="outline" size="sm" className="mt-2 text-xs border-emerald-300 dark:border-emerald-700">
            View My Applications
          </Button>
        </Link>
      </Card>
    );
  }

  // 2. Unauthenticated State
  if (!user) {
    return (
      <Card className="p-6 border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-blue-600" />
            Ready to Apply?
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Sign in to your ToolOut Candidate account to apply with 1-click or track your application status.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <Link href={`/login?next=/jobs/${job.slug}`} className="w-full">
            <Button variant="primary" size="md" className="w-full justify-center">
              Sign In to Apply
            </Button>
          </Link>
          <Link href="/register?role=candidate" className="w-full">
            <Button variant="outline" size="md" className="w-full justify-center">
              Create Candidate Account
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  // 3. Internal Application Flow (ToolOut Partner)
  if (isInternal) {
    return (
      <Card className="p-6 border-slate-200 dark:border-slate-800 space-y-5 shadow-md">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="success">1-Click Direct Application</Badge>
            <span className="text-[11px] text-slate-400">ToolOut Partner Opening</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Apply with your ToolOut Profile
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your candidate details, experience timeline, and selected resume will be submitted directly to the employer hiring team.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Resume Selection */}
        <div className="space-y-2">
          <label htmlFor="resume-select" className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
            <span>Select Resume to Attach</span>
            <Link href="/candidate/onboarding" className="text-[11px] text-blue-600 hover:underline">
              + Upload New Resume
            </Link>
          </label>

          {resumes.length === 0 ? (
            <div className="p-3 rounded-lg border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
              <span>No resume attached to your profile yet.</span>
              <Link href="/candidate/onboarding">
                <Button variant="outline" size="sm" className="text-xs">
                  Upload Resume
                </Button>
              </Link>
            </div>
          ) : (
            <select
              id="resume-select"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.resume_title} ({r.file_name}) {r.is_primary ? "★ Primary" : ""}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Optional Cover Note */}
        <div className="space-y-1.5">
          <label htmlFor="cover-note-input" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Cover Note (Optional)
          </label>
          <textarea
            id="cover-note-input"
            rows={3}
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            placeholder="Introduce yourself or highlight why your experience aligns with this position..."
            className="w-full p-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <Button
          onClick={handleInternalApply}
          disabled={isSubmitting || resumes.length === 0}
          variant="primary"
          size="md"
          className="w-full justify-center gap-2 font-semibold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting Application...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Submit 1-Click Application
            </>
          )}
        </Button>
      </Card>
    );
  }

  // 4. External Portal Application Flow (MNC Careers Site)
  return (
    <Card className="p-6 border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline">Verified External Opening</Badge>
          <span className="text-[11px] text-slate-400">Source: {job.source_name}</span>
        </div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Apply on Official Careers Portal
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          This opening is hosted on <strong>{job.company?.name || "the employer"}&apos;s</strong> official corporate portal.
          Clicking below will securely navigate you to their verified application page.
        </p>
      </div>

      <Button
        onClick={handleExternalApply}
        variant="primary"
        size="md"
        className="w-full justify-center gap-2 font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
      >
        <span>Continue to Official Application</span>
        <ExternalLink className="w-4 h-4" />
      </Button>

      <p className="text-[11px] text-slate-400 text-center">
        Your outbound application click will be saved in your candidate history so you can track where you applied.
      </p>
    </Card>
  );
}
