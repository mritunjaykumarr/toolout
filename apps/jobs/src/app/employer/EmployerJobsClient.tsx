"use client";

import React, { useState } from "react";
import { Button, Card, Badge, EmptyState } from "@/components/ui";
import { Plus, Briefcase, ExternalLink, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { PostVacancyModal } from "./PostVacancyModal";
import Link from "next/link";

interface EmployerJobsClientProps {
  initialJobs: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    created_at: string;
    application_type: string;
    applicant_count?: number;
  }>;
  companyName: string;
  isVerified: boolean;
}

export function EmployerJobsClient({
  initialJobs,
  companyName,
  isVerified,
}: EmployerJobsClientProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Manage Vacancies ({initialJobs.length})
          </h2>
          <p className="text-xs text-slate-500">
            {isVerified
              ? "Your account is verified. Newly posted jobs publish immediately."
              : "Account pending verification. Submitted jobs will enter review before appearing publicly."}
          </p>
        </div>

        <Button onClick={() => setModalOpen(true)} variant="primary" size="sm" className="gap-1.5 font-semibold">
          <Plus className="w-4 h-4" />
          Post New Vacancy
        </Button>
      </div>

      {initialJobs.length === 0 ? (
        <EmptyState
          title="No Published Vacancies Yet"
          description="Create your first job listing to receive applications from verified candidates across India and worldwide."
          actionText="Create Vacancy Now"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {initialJobs.map((job) => (
            <Card
              key={job.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {job.title}
                  </h3>
                  <Badge
                    variant={job.status === "active" ? "success" : "accent"}
                    className="capitalize text-[10px]"
                  >
                    {job.status}
                  </Badge>
                  <Badge variant="outline" className="capitalize text-[10px]">
                    {job.application_type === "internal" ? "1-Click" : "External"}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>Created {new Date(job.created_at).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>ID: {job.id.slice(0, 8)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link href={`/employer/jobs/${job.id}/applicants`}>
                  <Button variant="primary" size="sm" className="text-xs gap-1.5 font-semibold">
                    <Briefcase className="w-3.5 h-3.5" />
                    Applicants ({job.applicant_count || 0})
                  </Button>
                </Link>
                <Link href={`/jobs/${job.slug}`}>
                  <Button variant="outline" size="sm" className="text-xs gap-1">
                    View Public Role
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PostVacancyModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        companyName={companyName}
      />
    </>
  );
}
