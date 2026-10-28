"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { 
  Building2, Calendar, ExternalLink, CheckCircle2, ArrowRight,
  Clock, XCircle, UserCheck, AlertCircle
} from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";
import { withdrawApplicationAction } from "./actions";

interface ApplicationItem {
  id: string;
  application_type: "internal" | "external_click";
  status: string;
  applied_at: string;
  job?: {
    id: string;
    title: string;
    slug: string;
    location: string;
    company?: {
      name: string;
      logo_url?: string | null;
    } | null;
  } | null;
}

interface Props {
  initialApplications: ApplicationItem[];
}

export default function CandidateApplicationsClient({ initialApplications }: Props) {
  const [applications, setApplications] = useState(initialApplications);
  const [filter, setFilter] = useState<"all" | "internal" | "external">("all");
  const [isPending, startTransition] = useTransition();
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const filtered = applications.filter((app) => {
    if (filter === "internal") return app.application_type === "internal";
    if (filter === "external") return app.application_type === "external_click";
    return true;
  });

  const handleWithdraw = (appId: string) => {
    if (!confirm("Are you sure you want to withdraw this application? This action cannot be undone.")) {
      return;
    }

    startTransition(async () => {
      const res = await withdrawApplicationAction(appId);
      if (res.success) {
        setActionMsg("Application withdrawn successfully.");
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? { ...a, status: "withdrawn" } : a))
        );
      } else {
        setActionMsg(`Error: ${res.error}`);
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "hired":
        return <Badge variant="success" className="text-xs">🎉 Hired / Offer</Badge>;
      case "interview":
        return <Badge variant="accent" className="text-xs">📞 Interviewing</Badge>;
      case "shortlisted":
        return <Badge variant="accent" className="text-xs">⭐ Shortlisted</Badge>;
      case "reviewing":
      case "under_review":
        return <Badge variant="warning" className="text-xs text-amber-600 border-amber-300">Under Review</Badge>;
      case "withdrawn":
        return <Badge variant="outline" className="text-xs text-slate-400">Withdrawn</Badge>;
      case "rejected":
        return <Badge variant="outline" className="text-xs text-rose-600 border-rose-300">Not Selected</Badge>;
      case "external_clicked":
        return <Badge variant="outline" className="text-xs text-slate-500">Outbound Portal Visited</Badge>;
      default:
        return <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-300">Application Submitted</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {actionMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex justify-between items-center">
          <span>{actionMsg}</span>
          <button onClick={() => setActionMsg(null)} className="font-bold">✕</button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
            filter === "all" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          All Activity ({applications.length})
        </button>
        <button
          onClick={() => setFilter("internal")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
            filter === "internal" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          1-Click Direct Applications ({applications.filter((a) => a.application_type === "internal").length})
        </button>
        <button
          onClick={() => setFilter("external")}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
            filter === "external" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          External Job Portal Visits ({applications.filter((a) => a.application_type === "external_click").length})
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-400 text-sm">
          No records found matching this category.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => {
            const isInternal = app.application_type === "internal";
            const canWithdraw = isInternal && app.status !== "withdrawn" && app.status !== "hired" && app.status !== "rejected";

            return (
              <Card
                key={app.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 text-slate-600 font-bold">
                    {app.job?.company?.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={app.job.company.logo_url}
                        alt="Company"
                        className="w-full h-full object-contain p-1.5"
                      />
                    ) : (
                      <Building2 className="w-5 h-5 text-indigo-600" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">
                        {app.job?.company?.name || "Corporate Employer"}
                      </span>
                      {isInternal ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                          1-Click Direct
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                          External Portal
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                      {app.job?.title || "Role Application"}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(app.applied_at).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span>Location: {app.job?.location || "Remote"}</span>
                      <span>•</span>
                      <span className="font-mono">ID: {app.id.slice(0, 8)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <div>{getStatusBadge(app.status)}</div>

                  <div className="flex items-center gap-2">
                    {canWithdraw && (
                      <button
                        disabled={isPending}
                        onClick={() => handleWithdraw(app.id)}
                        className="text-xs text-rose-600 hover:text-rose-800 font-medium px-2 py-1 rounded hover:bg-rose-50 transition"
                      >
                        Withdraw
                      </button>
                    )}

                    {app.job?.slug && (
                      <Link href={`/jobs/${app.job.slug}`}>
                        <Button variant="outline" size="sm" className="gap-1 text-xs">
                          View Vacancy
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
