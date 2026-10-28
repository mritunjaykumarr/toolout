"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { 
  approveJobAction, 
  rejectJobAction, 
  setEmployerVerificationAction, 
  resolveJobReportAction 
} from "./actions";

interface Props {
  initialJobs: any[];
  initialEmployers: any[];
  initialReports: any[];
  initialAuditLogs: any[];
}

export default function AdminModerationClient({
  initialJobs,
  initialEmployers,
  initialReports,
  initialAuditLogs,
}: Props) {
  const [activeTab, setActiveTab] = useState<"jobs" | "employers" | "reports" | "audit">("jobs");
  const [jobs, setJobs] = useState(initialJobs);
  const [employers, setEmployers] = useState(initialEmployers);
  const [reports, setReports] = useState(initialReports);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [rejectReason, setRejectReason] = useState<{ [key: string]: string }>({});
  const [actionReportId, setActionReportId] = useState<string | null>(null);
  const [reportNote, setReportNote] = useState("");
  const [isPending, startTransition] = useTransition();
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const handleApproveJob = (jobId: string) => {
    startTransition(async () => {
      const res = await approveJobAction(jobId);
      if (res.success) {
        setActionMessage("Job listing successfully approved.");
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status: "active" } : j))
        );
      } else {
        setActionMessage(`Error: ${res.error}`);
      }
    });
  };

  const handleRejectJob = (jobId: string) => {
    const reason = rejectReason[jobId] || "Listing violates platform content quality guidelines.";
    startTransition(async () => {
      const res = await rejectJobAction(jobId, reason);
      if (res.success) {
        setActionMessage("Job listing rejected and archived.");
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status: "closed" } : j))
        );
      } else {
        setActionMessage(`Error: ${res.error}`);
      }
    });
  };

  const handleVerifyEmployer = (userId: string, status: "verified" | "rejected" | "suspended") => {
    startTransition(async () => {
      const res = await setEmployerVerificationAction(userId, status);
      if (res.success) {
        setActionMessage(`Employer status updated to ${status}.`);
        setEmployers((prev) =>
          prev.map((e) =>
            e.user_id === userId
              ? { ...e, verification_status: status === "suspended" ? "rejected" : status }
              : e
          )
        );
      } else {
        setActionMessage(`Error: ${res.error}`);
      }
    });
  };

  const handleResolveReport = (reportId: string, status: "resolved" | "dismissed") => {
    startTransition(async () => {
      const res = await resolveJobReportAction(reportId, status, reportNote);
      if (res.success) {
        setActionMessage(`Report marked as ${status}.`);
        setReports((prev) =>
          prev.map((r) =>
            r.id === reportId ? { ...r, status, action_taken: reportNote } : r
          )
        );
        setActionReportId(null);
        setReportNote("");
      } else {
        setActionMessage(`Error: ${res.error}`);
      }
    });
  };

  return (
    <div className="space-y-6">
      {actionMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex justify-between items-center">
          <span>{actionMessage}</span>
          <button 
            onClick={() => setActionMessage(null)}
            className="text-emerald-600 hover:text-emerald-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl px-4 pt-2 gap-2">
        <button
          onClick={() => setActiveTab("jobs")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === "jobs"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Job Postings ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab("employers")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === "employers"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Employer Verifications ({employers.length})
        </button>
        <button
          onClick={() => setActiveTab("reports")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === "reports"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Candidate Job Reports ({reports.length})
        </button>
        <button
          onClick={() => setActiveTab("audit")}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === "audit"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* TAB CONTENT: JOBS */}
      {activeTab === "jobs" && (
        <div className="bg-white rounded-b-xl border border-slate-200 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Job Listings & Moderation</h2>
            <span className="text-xs text-slate-500">Review jobs for compliance and authenticity</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 border-collapse">
              <thead className="bg-slate-50 text-xs uppercase font-medium text-slate-500 border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Title & Company</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">
                        <Link href={`/jobs/${job.slug}`} target="_blank" className="hover:text-indigo-600">
                          {job.title}
                        </Link>
                      </div>
                      <div className="text-xs text-slate-500">
                        {job.company?.name || "Direct Employer"} • {job.location} ({job.work_arrangement})
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-700">
                        {job.category || "General"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-500">
                      {job.source_provider} ({job.source_name})
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        job.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : job.status === "draft"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {job.status !== "active" && (
                        <button
                          disabled={isPending}
                          onClick={() => handleApproveJob(job.id)}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Approve
                        </button>
                      )}
                      {job.status !== "closed" && (
                        <div className="inline-flex gap-1 items-center">
                          <input
                            type="text"
                            placeholder="Reason..."
                            value={rejectReason[job.id] || ""}
                            onChange={(e) => setRejectReason({ ...rejectReason, [job.id]: e.target.value })}
                            className="px-2 py-1 text-xs border border-slate-300 rounded w-28"
                          />
                          <button
                            disabled={isPending}
                            onClick={() => handleRejectJob(job.id)}
                            className="px-2 py-1 bg-rose-600 text-white rounded-lg text-xs font-medium hover:bg-rose-700 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: EMPLOYERS */}
      {activeTab === "employers" && (
        <div className="bg-white rounded-b-xl border border-slate-200 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Employer Accounts & Verification</h2>
            <span className="text-xs text-slate-500">Verify company legitimacy before allowing direct vacancies</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 border-collapse">
              <thead className="bg-slate-50 text-xs uppercase font-medium text-slate-500 border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Contact Person</th>
                  <th className="py-3 px-4">Work Email</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employers.map((emp) => (
                  <tr key={emp.user_id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{emp.company_name}</div>
                      {emp.company_website && (
                        <div className="text-xs text-indigo-600 truncate max-w-[200px]">
                          <a href={emp.company_website.startsWith("http") ? emp.company_website : `https://${emp.company_website}`} target="_blank" rel="noopener noreferrer">
                            {emp.company_website}
                          </a>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-800">{emp.full_name || "Representative"}</div>
                      <div className="text-xs text-slate-500">{emp.job_title || "Lead"}</div>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono">{emp.work_email || emp.user_id?.slice(0, 8)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        emp.verification_status === "verified"
                          ? "bg-emerald-100 text-emerald-800"
                          : emp.verification_status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}>
                        {emp.verification_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {emp.verification_status !== "verified" && (
                        <button
                          disabled={isPending}
                          onClick={() => handleVerifyEmployer(emp.user_id, "verified")}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Verify Employer
                        </button>
                      )}
                      {emp.verification_status !== "rejected" && (
                        <button
                          disabled={isPending}
                          onClick={() => handleVerifyEmployer(emp.user_id, "suspended")}
                          className="px-3 py-1 bg-rose-600 text-white rounded-lg text-xs font-medium hover:bg-rose-700 disabled:opacity-50"
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: REPORTS */}
      {activeTab === "reports" && (
        <div className="bg-white rounded-b-xl border border-slate-200 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Job Authenticity Reports</h2>
            <span className="text-xs text-slate-500">User-flagged fake, expired, or non-compliant listings</span>
          </div>

          {reports.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">No user reports logged yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <div key={rep.id} className="py-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-semibold px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded">
                        Reason: {rep.reason}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">
                        Reported Listing: {rep.job?.title || `Job #${rep.job_id}`}
                      </h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      rep.status === "resolved"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}>
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    "{rep.details || "No additional comments provided."}"
                  </p>
                  
                  {actionReportId === rep.id ? (
                    <div className="flex gap-2 items-center pt-2">
                      <input
                        type="text"
                        placeholder="Resolution note / action taken..."
                        value={reportNote}
                        onChange={(e) => setReportNote(e.target.value)}
                        className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-xs"
                      />
                      <button
                        onClick={() => handleResolveReport(rep.id, "resolved")}
                        className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded hover:bg-emerald-700"
                      >
                        Mark Resolved
                      </button>
                      <button
                        onClick={() => handleResolveReport(rep.id, "dismissed")}
                        className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-semibold rounded hover:bg-slate-300"
                      >
                        Dismiss
                      </button>
                      <button
                        onClick={() => setActionReportId(null)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        onClick={() => setActionReportId(rep.id)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        Resolve / Take Action →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: AUDIT LOGS */}
      {activeTab === "audit" && (
        <div className="bg-white rounded-b-xl border border-slate-200 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">System Audit Trail</h2>
            <span className="text-xs text-slate-500">Immutable ledger of administrative actions</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono text-slate-600 border-collapse">
              <thead className="bg-slate-50 uppercase font-semibold text-slate-500 border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Actor</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Target</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-500">
                      {new Date(log.created_at).toLocaleTimeString()} {new Date(log.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 px-3 truncate max-w-[120px]">{log.actor_id || "System"}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{log.action}</td>
                    <td className="py-2.5 px-3">{log.target_type}:{log.target_id.slice(0, 8)}</td>
                    <td className="py-2.5 px-3 max-w-xs truncate">{JSON.stringify(log.details)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

