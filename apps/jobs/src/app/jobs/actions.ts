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
  }

  return result;
}

/**
 * Logs an external application outbound click without falsifying a submission.
 */
export async function trackExternalApplyAction(
  jobId: string,
  destinationUrl: string
): Promise<ApplyActionResult> {
  const user = await getServerUser();
  if (user) {
    await recordApplication({
      jobId,
      userId: user.id,
      applicationType: "external_click",
      candidateEmail: user.email,
      candidateName: (user.user_metadata?.full_name as string) || "Candidate",
    });
    revalidatePath("/candidate/applications");
  }

  return {
    success: true,
    redirectUrl: destinationUrl,
  };
}
