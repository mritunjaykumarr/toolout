"use client";

// Creator-only builder route. Auth-guarded (redirect to login); the RLS policies also ensure a
// creator can only ever load/edit their own quiz, so this guard is UX, not the security boundary.

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import QuizBuilder from "@/components/quiz-maker/QuizBuilder";

export default function QuizEditPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { quizId } = useParams<{ quizId: string }>();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=/tools/quiz-maker/${quizId}/edit`);
  }, [loading, user, router, quizId]);

  if (loading || !user) {
    return (
      <div className="safe-container py-16 text-sm text-[var(--page-muted)]">Loading builder…</div>
    );
  }

  return (
    <div className="safe-container py-10">
      <QuizBuilder quizId={quizId} />
    </div>
  );
}
