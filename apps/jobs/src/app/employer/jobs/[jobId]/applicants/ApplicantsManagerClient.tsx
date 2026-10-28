"use client";

import { useState, useTransition } from "react";
import { updateApplicantStatusAction } from "@/app/employer/actions";
import { 
  CheckCircle2, Clock, XCircle, UserCheck, FileText, Download, 
  MessageSquare, ChevronRight 
} from "lucide-react";

interface Application {
  id: string;
  job_id: string;
  user_id: string;
  resume_id: string | null;
  application_type: string;
  status: "submitted" | "reviewing" | "shortlisted" | "interview" | "rejected" | "hired";
  candidate_name: string | null;
  candidate_email: string | null;
  cover_note: string | null;
  hiring_notes: string | null;
  applied_at: string;
  resume?: {
    id: string;
    file_name: string;
    file_size: number;
    storage_path: string;
  } | null;
}

interface Props {
  jobId: string;
  jobTitle: string;
  initialApplications: Application[];
}

const STATUS_OPTIONS: Array<Application["status"]> = [
  "submitted",
  "reviewing",
  "shortlisted",
  "interview",
  "rejected",
  "hired",
];

export default function ApplicantsManagerClient({
  jobId,
  jobTitle,
  initialApplications,
}: Props) {
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>("");
  const [selectedNewStatus, setSelectedNewStatus] = useState<Application["status"]>("reviewing");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const filteredApps = applications.filter((app) =>
    filterStatus === "all" ? true : app.status === filterStatus
  );

  const handleOpenDetail = (app: Application) => {
    setSelectedApp(app);
    setEditingNotes(app.hiring_notes || "");
    setSelectedNewStatus(app.status);
    setMessage(null);
  };

  const handleUpdate = () => {
    if (!selectedApp) return;

    startTransition(async () => {
      const res = await updateApplicantStatusAction(
        selectedApp.id,
        selectedNewStatus,
        editingNotes
      );

      if (res.success) {
        setMessage("Candidate application updated successfully.");
        setApplications((prev) =>
          prev.map((a) =>
            a.id === selectedApp.id
              ? { ...a, status: selectedNewStatus, hiring_notes: editingNotes }
              : a
          )
        );
        setSelectedApp((prev) =>
          prev ? { ...prev, status: selectedNewStatus, hiring_notes: editingNotes } : null
        );
      } else {
        setMessage(`Error: ${res.error}`);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === "all"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Candidates ({applications.length})
          </button>
          {STATUS_OPTIONS.map((st) => {
            const count = applications.filter((a) => a.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  filterStatus === st
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: List and Review Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Applicants List */}
        <div className="lg:col-span-6 space-y-3">
          {filteredApps.length === 0 ? (
            <div className="p-8 bg-white border border-slate-200 rounded-xl text-center text-slate-400 text-sm">
              No candidates found matching this status filter.
            </div>
          ) : (
            filteredApps.map((app) => {
              const isSelected = selectedApp?.id === app.id;
              return (
                <div
                  key={app.id}
                  onClick={() => handleOpenDetail(app)}
                  className={`p-4 rounded-xl border transition cursor-pointer bg-white ${
                    isSelected
                      ? "border-indigo-600 ring-2 ring-indigo-100"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {app.candidate_name || "Applicant"}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        {app.candidate_email || "Email confidential"}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                        app.status === "hired"
                          ? "bg-emerald-100 text-emerald-800"
                          : app.status === "interview"
                          ? "bg-indigo-100 text-indigo-800"
                          : app.status === "shortlisted"
                          ? "bg-blue-100 text-blue-800"
                          : app.status === "rejected"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                    <span>Applied {new Date(app.applied_at).toLocaleDateString()}</span>
                    {app.resume && (
                      <span className="text-indigo-600 font-medium inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> Resume attached
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Detail and Pipeline Review Pane */}
        <div className="lg:col-span-6">
          {selectedApp ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 sticky top-6">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {selectedApp.candidate_name || "Candidate Profile"}
                  </h2>
                  <p className="text-xs text-slate-500 font-mono">
                    {selectedApp.candidate_email}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  Applied on {new Date(selectedApp.applied_at).toLocaleString()}
                </div>
              </div>

              {message && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs">
                  {message}
                </div>
              )}

              {/* Cover note */}
              {selectedApp.cover_note && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Candidate Note
                  </h4>
                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                    {selectedApp.cover_note}
                  </p>
                </div>
              )}

              {/* Resume download / access */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Resume Document
                </h4>
                {selectedApp.resume ? (
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-medium text-slate-800 truncate max-w-[200px]">
                        {selectedApp.resume.file_name}
                      </span>
                    </div>
                    <a
                      href={`/api/candidate/resume/download/${selectedApp.resume.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No resume file attached.</p>
                )}
              </div>

              {/* Stage Pipeline Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Move Applicant Stage
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSelectedNewStatus(st)}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg capitalize border transition ${
                        selectedNewStatus === st
                          ? "bg-indigo-50 border-indigo-600 text-indigo-700"
                          : "border-slate-200 hover:border-slate-300 text-slate-600"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Private Hiring Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Internal Hiring Notes (Confidential to Employer)
                </label>
                <textarea
                  rows={3}
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  placeholder="Record interview notes, technical screening feedback, compensation notes..."
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleUpdate}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition disabled:opacity-50"
                >
                  {isPending ? "Saving..." : "Save Status & Notes"}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 bg-white border border-slate-200 rounded-xl text-center text-slate-400 text-sm">
              Select an applicant from the left to view qualifications, resume, and manage their status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
