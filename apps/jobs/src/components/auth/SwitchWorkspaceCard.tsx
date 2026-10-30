"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { User, Building2, Loader2, ArrowRight } from "lucide-react";
import { switchActiveRoleAction } from "@/app/auth/switch-role/actions";
import { useAuth } from "@/components/AuthProvider";

interface SwitchWorkspaceCardProps {
  currentRole: "candidate" | "employer";
}

export function SwitchWorkspaceCard({ currentRole }: SwitchWorkspaceCardProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { refreshSession } = useAuth();

  const targetRole = currentRole === "employer" ? "candidate" : "employer";

  function handleSwitch() {
    startTransition(async () => {
      const result = await switchActiveRoleAction(targetRole);
      if (result.success && result.redirectTo) {
        await refreshSession();
        window.location.href = result.redirectTo;
      }
    });
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20">
          {targetRole === "candidate" ? (
            <User className="h-4.5 w-4.5" />
          ) : (
            <Building2 className="h-4.5 w-4.5" />
          )}
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-200">
            {targetRole === "candidate" ? "Switch to Candidate Workspace" : "Switch to Employer Desk"}
          </h4>
          <p className="text-[11px] text-slate-400">
            {targetRole === "candidate"
              ? "Apply to open jobs and manage your candidate resumes."
              : "Post vacancies and review incoming applicant submissions."}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSwitch}
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition-colors disabled:opacity-60 cursor-pointer"
      >
        {isPending ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Switching Workspace...
          </>
        ) : (
          <>
            Switch to {targetRole === "candidate" ? "Candidate Workspace" : "Employer Desk"}
            <ArrowRight className="h-3.5 w-3.5" />
          </>
        )}
      </button>
    </div>
  );
}

