"use client";

// Creator-only results route. Auth-guarded; get_quiz_results is owner-checked server-side, so a
// non-owner reaching this URL just sees a "not found / not yours" message.

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import QuizResults from "@/components/quiz-maker/QuizResults";

export default function QuizResultsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { quizId } = useParams<{ quizId: string }>();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=/tools/quiz-maker/${quizId}/results`);
  }, [loading, user, router, quizId]);

  if (loading || !user) {
    return (
      <div className="safe-container py-16 text-sm text-[var(--page-muted)]">Loading results…</div>
    );
  }

  return (
    <div className="safe-container py-10">
      <QuizResults quizId={quizId} />
    </div>
  );
}
