'use client';

// Creator-only results route. Auth-guarded; get_quiz_results is owner-checked server-side, so a
// non-owner reaching this URL just sees a "not found / not yours" message.

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import QuizResults from '@/components/quiz-maker/QuizResults';

export default function QuizResultsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { quizId } = useParams<{ quizId: string }>();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=/tools/quiz-maker/${quizId}/results`);
    }
  }, [loading, user, router, quizId]);

  if (loading || !user) {
    return (
      <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <div className="w-full max-w-[1440px] mx-auto px-[clamp(16px,5vw,64px)] py-16 flex items-center gap-2 text-sm text-[var(--text-2)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
          <span>Loading results…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="w-full max-w-[1440px] mx-auto px-[clamp(16px,5vw,64px)] py-8 sm:py-10 min-w-0">
        <QuizResults quizId={quizId} />
      </div>
    </div>
  );
}
