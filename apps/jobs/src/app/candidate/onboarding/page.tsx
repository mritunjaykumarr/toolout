import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/server";
import { getCandidateProfileData } from "../actions";
import { CandidateOnboardingWizard } from "./CandidateOnboardingWizard";

export const metadata: Metadata = {
  title: "Candidate Profile Onboarding | ToolOut Jobs",
  description: "Complete your professional candidate profile to unlock 1-click apply and recruiter recommendations.",
};

export default async function CandidateOnboardingPage() {
  const auth = await requireAuth({
    allowedRoles: ["candidate", "admin"],
    currentPath: "/candidate/onboarding",
  });

  const initialData = await getCandidateProfileData();

  return (
    <div className="min-h-screen py-8 md:py-12 bg-slate-50 dark:bg-slate-950">
      <CandidateOnboardingWizard
        user={auth.user}
        initialData={initialData}
        userEmail={auth.user.email || ""}
        initialFullName={auth.fullName || ""}
      />
    </div>
  );
}
