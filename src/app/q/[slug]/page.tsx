"use client";

// Public attempt page for /q/[slug]. Login is required to attempt (so scores can be tied to a
// person and one attempt enforced per user), so an unauthenticated visitor is sent to /login with
// a safe `next` back to this quiz. The attempt flow + server-authoritative timer live in
// QuizAttempt; this page is just the auth gate + app-shell wrapper. No AdSlot (UGC). See quiz.md §12/§14.

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import QuizAttempt from "@/components/quiz-maker/QuizAttempt";

export default function PublicQuizPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { slug } = useParams<{ slug: string }>();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=/q/${slug}`);
  }, [loading, user, router, slug]);

  if (loading || !user) {
    return (
      <div className="safe-container flex items-center gap-2 py-24 text-sm text-[var(--page-muted)]">
        <Loader2 size={16} className="animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <div className="safe-container">
      <QuizAttempt slug={slug} />
    </div>
  );
}
