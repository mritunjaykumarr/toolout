import type { Metadata } from "next";
import Link from "next/link";
import { Container, Button } from "@/components/ui";
import { Briefcase } from "lucide-react";
import { requireAuth } from "@/lib/auth/server";
import { getCandidateApplications } from "@/lib/jobs/repository";
import CandidateApplicationsClient from "./CandidateApplicationsClient";

export const metadata: Metadata = {
  title: "My Applications & Status Tracking | ToolOut Jobs",
  description: "Track internal application stages and view logged external opportunities.",
};

export default async function CandidateApplicationsPage() {
  const auth = await requireAuth({
    allowedRoles: ["candidate", "admin"],
    currentPath: "/candidate/applications",
  });

  const applications = await getCandidateApplications(auth.user.id);

  return (
    <div className="py-8 md:py-12 bg-slate-50 min-h-screen">
      <Container size="xl">
        {/* Header Breadcrumb & Title */}
        <div className="mb-8 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Link href="/candidate" className="hover:text-indigo-600 transition-colors">
              Candidate Workspace
            </Link>
            <span>/</span>
            <span className="text-slate-600 font-medium">My Applications</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                My Job Applications & Tracking
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Real-time status tracking for internal 1-Click submissions and logged external company applications.
              </p>
            </div>

            <Link href="/jobs">
              <Button variant="primary" size="sm" className="gap-1.5 font-semibold">
                <Briefcase className="w-4 h-4" />
                Explore Vacancies
              </Button>
            </Link>
          </div>
        </div>

        {/* Client Interactive Tracking List */}
        <CandidateApplicationsClient initialApplications={(applications || []) as any} />
      </Container>
    </div>
  );
}
