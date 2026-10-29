"use server";

import { getServerUser } from "@/lib/auth/server";
import { recordApplication } from "@/lib/jobs/repository";
import { revalidatePath } from "next/cache";

export interface ApplyActionResult {
  success: boolean;
  error?: string;
  applicationId?: string;
  redirectUrl?: string;
}

/**
 * Handles 1-Click Internal Application using candidate's saved profile & resume.
 */
export async function applyInternalAction(
  jobId: string,
  resumeId: string,
  coverNote?: string
): Promise<ApplyActionResult> {
  const user = await getServerUser();
  if (!user) {
    return {
      success: false,
      error: "You must be signed in as a candidate to submit an application.",
    };
  }

  const result = await recordApplication({
    jobId,
    userId: user.id,
    resumeId,
    applicationType: "internal",
    candidateEmail: user.email,
    candidateName: (user.user_metadata?.full_name as string) || "Candidate",
    coverNote: coverNote || null,
  });

  if (result.success) {
    revalidatePath("/candidate");
    revalidatePath("/candidate/applications");

    // Phase 08: Send confirmation email asynchronously without blocking the user response
    if (user.email && result.applicationId) {
      import("@/lib/email/mailer")
        .then(({ sendApplicationReceivedEmail }) => {
          sendApplicationReceivedEmail({
            candidateEmail: user.email!,
            candidateName: (user.user_metadata?.full_name as string) || "Candidate",
            jobTitle: "the requested position",
            companyName: "the hiring organization",
            applicationId: result.applicationId!,
          }).catch((err) => console.error("[Mailer] Application email trigger failed:", err));
        })
        .catch(() => {});
    }
  }

  return result;
}

/**
 * Logs an external application outbound click without falsifying a submission.
 */
export async function logExternalClickAction(
  jobId: string,
  destinationUrl: string
): Promise<{ success: boolean; url: string }> {
  try {
    const user = await getServerUser();
    if (user) {
      await recordApplication({
        jobId,
        userId: user.id,
        applicationType: "external_click",
        candidateEmail: user.email,
        candidateName: (user.user_metadata?.full_name as string) || "Candidate",
      });
    }
  } catch {
    // Non-blocking telemetry
  }

  return { success: true, url: destinationUrl };
}

// Alias for backwards compatibility with ApplySection
export const trackExternalApplyAction = logExternalClickAction;
