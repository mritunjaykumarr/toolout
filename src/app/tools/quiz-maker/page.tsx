'use client';

// First-party landing for the MCQ Quiz Maker. This is the ONLY quiz surface that runs ads — the
// public /q/[slug] attempt pages are UGC (noindex, no AdSlot). Honest copy: unlike client-only ToolOut
// tools, quizzes are stored on ToolOut's server so they can be shared and scored.

import React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import AdSlot from '@/components/AdSlot';
import QuizDashboard from '@/components/quiz-maker/QuizDashboard';
import { ToolShell } from '@/components/tool-shell';
import { QUIZ_FAQS } from './faq';

export default function QuizMakerPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Education', href: '/tools' },
        { label: 'MCQ Quiz Maker' },
      ]}
      eyebrow="EDUCATION · ONLINE ASSESSMENT"
      title="Online MCQ Quiz Maker."
      italicTitleWord="Quiz Maker."
      description="Build a multiple-choice quiz, share a single link, and get automatic server-side scoring with timers and per-question analytics."
      processingMode="server"
      trustItems={[
        'Server-stored quizzes',
        'Auto-graded & timed',
        'Free forever',
      ]}
      workspace={
        <div className="space-y-6">
          <AdSlot format="horizontal" />

          {loading ? (
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 flex items-center gap-2.5 text-sm text-[var(--text-2)]"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <Loader2 className="w-4 h-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
              <span>Loading your quiz workspace…</span>
            </div>
          ) : user ? (
            <QuizDashboard />
          ) : (
            <div
              className="rounded-[20px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 text-center"
              style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
            >
              <div
                className="w-14 h-14 mx-auto rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center mb-4"
                style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
              >
                <LogIn className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2
                className="text-2xl sm:text-3xl font-normal text-[var(--text)]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Sign in to build a quiz
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-2)] leading-relaxed">
                You’ll need a free ToolOut account to create quizzes, publish shareable links, and review participant responses.
              </p>
              <button
                type="button"
                onClick={() => router.push('/login?next=/tools/quiz-maker')}
                className="editorial-btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Sign in to continue</span>
              </button>
            </div>
          )}
        </div>
      }
      whyUseTitle="Focused Multiple-Choice Testing & Live Analytics"
      whyUseIntro="Create single-answer MCQ tests in minutes, enforce server-verified timers, and inspect per-question correct rates without juggling spreadsheets."
      whyUseFeatures={[
        {
          title: 'Single-Answer MCQs & Marks',
          description:
            'Write clear questions with one correct option each, configure marks per question, and reorder or duplicate items freely while in draft.',
        },
        {
          title: 'Server-Enforced Timers',
          description:
            'Add a time limit in minutes and the countdown is validated on ToolOut’s server — refreshing or altering a device clock grants no extra time.',
        },
        {
          title: 'Shareable Link & Live Breakdown',
          description:
            'Publish once to get a short link. Signed-in participants submit once, answers stay private before grading, and results populate live.',
        },
      ]}
      idealWorkflowsTitle="Ideal Classroom & Team Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Classroom & Practice Tests',
          description:
            'Run timed or untimed quizzes for students, decide when scores become visible, and review question-by-question difficulty.',
        },
        {
          title: 'Candidate Screening Checks',
          description:
            'Send a single shareable quiz link to evaluate technical fundamentals with automatic scoring and a live participant roster.',
        },
        {
          title: 'Team Onboarding & Reviews',
          description:
            'Verify policy or product training comprehension quickly without paid form builders or manual answer-key spreadsheets.',
        },
      ]}
      faqs={QUIZ_FAQS.map((f) => ({
        question: f.q,
        answer: f.a,
      }))}
      disclaimer="Most ToolOut tools run entirely in your browser. The Quiz Maker stores quizzes and participants' answers on ToolOut's server so links can be shared and graded safely. Correct answers are never sent to a participant's browser before grading."
      relatedToolIds={['word-counter', 'pdf-suite', 'link-shortener']}
    />
  );
}
