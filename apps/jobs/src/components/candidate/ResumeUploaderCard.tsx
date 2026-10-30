"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Loader2, Sparkles, CheckCircle2, AlertCircle, FileCheck2, Download } from "lucide-react";
import { Card, Badge, Button } from "@/components/ui";
import type { CandidateResume } from "@/types/candidate";

interface ResumeUploaderCardProps {
  primaryResume?: CandidateResume | null;
}

export function ResumeUploaderCard({ primaryResume }: ResumeUploaderCardProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoFilledList, setAutoFilledList] = useState<string[]>([]);

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("File exceeds maximum 10 MB limit.");
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".doc") && !lower.endsWith(".docx")) {
      setErrorMsg("Please upload a PDF, DOC, or DOCX document.");
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setAutoFilledList([]);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name.replace(/\.[^/.]+$/, ""));
      formData.append("is_primary", "true");
      formData.append("auto_fill", "true");

      const res = await fetch("/api/candidate/resume/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload and parse resume.");
      }

      setSuccessMsg("Resume uploaded and parsed successfully!");
      if (Array.isArray(data.autoFilledFields) && data.autoFilledFields.length > 0) {
        setAutoFilledList(data.autoFilledFields);
      }

      // Refresh server components to immediately display updated profile fields
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error uploading resume.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-blue-600" />
          Primary Resume
        </h2>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer disabled:opacity-50"
        >
          {primaryResume ? "Replace" : "Upload"}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleFileSelected}
        className="hidden"
      />

      {/* Uploading Status Banner */}
      {isUploading && (
        <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/10 text-xs text-blue-400 flex items-start gap-2.5 animate-pulse">
          <Loader2 className="w-4 h-4 animate-spin flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-200">Parsing Resume & Auto-filling Profile...</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Extracting skills, experience, and contact details with AI.
            </p>
          </div>
        </div>
      )}

      {/* Success Notification with Auto-filled fields */}
      {successMsg && !isUploading && (
        <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-400 space-y-1.5">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            {successMsg}
          </div>
          {autoFilledList.length > 0 && (
            <div className="text-[11px] text-emerald-300/90 pt-1 border-t border-emerald-500/20">
              <span className="font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Auto-populated profile fields:
              </span>
              <p className="mt-0.5 leading-relaxed text-emerald-200/80">
                {autoFilledList.join(", ")}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error Notification */}
      {errorMsg && !isUploading && (
        <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-400 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Upload failed</p>
            <p className="text-[11px]">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Active Resume Display or Empty State */}
      {primaryResume ? (
        <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {primaryResume.resume_title}
              </h4>
              <p className="text-xs text-slate-500 truncate">
                {primaryResume.file_name} &bull;{" "}
                {primaryResume.file_size_bytes
                  ? (primaryResume.file_size_bytes / (1024 * 1024)).toFixed(2)
                  : "0.00"}{" "}
                MB
              </p>
            </div>
            <Badge variant="default" className="flex-shrink-0">
              Primary
            </Badge>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <a
              href={`/api/candidate/resume/download/${primaryResume.id}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1"
            >
              <Button variant="outline" size="sm" className="w-full gap-1.5 cursor-pointer">
                <Download className="w-3.5 h-3.5" />
                Download
              </Button>
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="gap-1.5 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              Replace
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center py-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl space-y-3">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
            <FileUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              No resume attached yet
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Upload your PDF to automatically parse and fill your profile!
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Upload & Auto-Fill
          </Button>
        </div>
      )}
    </Card>
  );
}

