"use client";

// First-party landing for the MCQ Quiz Maker. This is the ONLY quiz surface that runs ads — the
// public /q/[slug] attempt pages are UGC (noindex, no AdSlot). Honest copy: unlike most ToolOut
// tools, quizzes are stored on ToolOut's server so they can be shared and scored. See quiz.md §12.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Clock, Link2, ListChecks, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import AdSlot from "@/components/AdSlot";
import QuizDashboard from "@/components/quiz-maker/QuizDashboard";
import { QUIZ_FAQS } from "./faq";

const FEATURES = [
  {
    icon: ListChecks,
    title: "Single-answer MCQs",
    body: "Write questions with one correct option each, set marks per question, and reorder freely while it’s a draft.",
  },
  {
    icon: Clock,
    title: "Timed or untimed",
    body: "Add a time limit and the countdown is enforced on the server — a refreshed or tampered clock gains no extra time.",
  },
  {
    icon: Link2,
    title: "Share one link",
    body: "Publish to get a short link. Anyone signed in can attempt it once; scoring is automatic.",
  },
  {
    icon: BarChart3,
    title: "Live analytics",
    body: "See every response, average score, and a per-question correct-rate breakdown as submissions arrive.",
  },
];

const STEPS = [
  "Sign in and create a quiz — add questions, options, and mark the correct answer.",
  "Choose a time limit and when scores are visible, then publish to get a shareable link.",
  "Share the link. Participants sign in, answer, and submit — grading is instant and automatic.",
  "Open the results dashboard to track responses and per-question performance.",
];

export default function QuizMakerPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  return (
    <div className="safe-container py-10">
      <nav className="mb-6 text-sm text-[var(--page-muted)]">
        <Link href="/" className="hover:text-[var(--page-ink)]">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/#tool-directory" className="hover:text-[var(--page-ink)]">Tools</Link>
        <span className="mx-1.5">/</span>
        <span className="text-[var(--page-ink)]">MCQ Quiz Maker</span>
      </nav>

      <header className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--page-line)] bg-[var(--page-card)] px-3 py-1 text-xs font-medium text-[var(--page-muted)]">
          <ListChecks size={13} /> Education
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--page-ink)] sm:text-4xl">
          MCQ Quiz Maker
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--page-muted)]">
          Build a multiple-choice quiz, share a link, and get automatic scoring with per-question
          analytics. Set a timer, choose when results show, and watch responses roll in live.
        </p>
      </header>

      <AdSlot format="horizontal" />

      {loading ? (
        <div className="flex items-center gap-2 py-16 text-sm text-[var(--page-muted)]">
          <Loader2 size={16} className="animate-spin" /> Loading…
        </div>
      ) : user ? (
        <div className="mt-4">
          <QuizDashboard />
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-[var(--page-line)] bg-[var(--page-card)] p-8 text-center">
          <LogIn size={28} className="mx-auto text-[var(--brand)]" />
          <h2 className="mt-3 text-lg font-semibold text-[var(--page-ink)]">Sign in to build a quiz</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--page-muted)]">
            You’ll need a free ToolOut account to create quizzes and view responses. It only takes a
            moment.
          </p>
          <button
            type="button"
            onClick={() => router.push("/login?next=/tools/quiz-maker")}
            className="primary-action mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <LogIn size={15} /> Sign in to continue
          </button>
        </div>
      )}

      {/* SEO / how-it-works content */}
      <section className="mt-14">
        <h2 className="text-xl font-semibold text-[var(--page-ink)]">How it works</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {STEPS.map((step, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/10 text-sm font-semibold text-[var(--brand)]">
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed text-[var(--page-muted)]">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-[var(--page-ink)]">Features</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                  <Icon size={18} />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-[var(--page-ink)]">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--page-muted)]">{f.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--page-ink)]">
          <ShieldCheck size={16} className="text-[var(--brand)]" /> A note on privacy
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--page-muted)]">
          Most ToolOut tools run entirely in your browser. The Quiz Maker is different: to share a
          quiz and score responses, your quizzes and participants’ answers are stored on ToolOut’s
          server. Correct answers are never sent to a participant’s browser before grading, and only
          you can see your quizzes and their responses.
        </p>
      </section>

      {/* FAQ — mirrors the FAQPage JSON-LD in layout.tsx (shared source in ./faq). */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold text-[var(--page-ink)]">Frequently asked questions</h2>
        <div className="mt-4 space-y-2.5">
          {QUIZ_FAQS.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-[var(--page-line)] bg-[var(--page-card)] p-4 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[var(--page-ink)]">
                {f.q}
                <span className="shrink-0 text-[var(--page-muted)] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--page-muted)]">{f.a}</p>
            </details>
          ))} 
        </div>
      </section>
    </div>
  );
}
