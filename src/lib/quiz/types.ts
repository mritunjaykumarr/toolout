// Shared types for the MCQ Quiz Maker. Row shapes mirror supabase/quiz.sql; the "Public*"
// and "*Result" shapes mirror the jsonb the security-definer RPCs return (is_correct is never
// present in any participant-facing shape). See quiz.md §7–§11.

export type QuizStatus = "draft" | "published" | "closed";
export type ResultsVisibility = "immediate" | "after_close" | "never";

export interface QuizSettings {
  time_limit_seconds: number | null; // null = untimed
  results_visibility: ResultsVisibility;
  require_login: boolean; // v1 always true; kept for forward-compat
}

// A creator's own quiz row (read via RLS with the browser client).
export interface Quiz {
  id: string;
  creator_id: string;
  slug: string | null;
  title: string;
  description: string;
  status: QuizStatus;
  settings: QuizSettings;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  quiz_id: string;
  prompt: string;
  marks: number;
  position: number;
}

export interface Option {
  id: string;
  question_id: string;
  label: string;
  is_correct: boolean; // SECRET — only ever read by the creator (owner) or graded server-side
  position: number;
}

// Quiz + nested questions/options, as loaded into the builder (creator/owner only).
export interface QuizWithContent extends Quiz {
  questions: (Question & { options: Option[] })[];
}

// Dashboard row: a quiz plus its submitted-response count.
export interface QuizSummary extends Quiz {
  responseCount: number;
}

// ---- Builder working shapes (client-side editing; ids are client-generated) ----
export interface OptionDraft {
  id: string;
  label: string;
  is_correct: boolean;
  position: number;
}
export interface QuestionDraft {
  id: string;
  prompt: string;
  marks: number;
  position: number;
  options: OptionDraft[];
}

// ---- RPC shapes (participant-facing — no is_correct) ----
export interface PublicOption {
  id: string;
  label: string;
  position: number;
}
export interface PublicQuestion {
  id: string;
  prompt: string;
  marks: number;
  position: number;
  options: PublicOption[];
}
export interface PublicQuiz {
  id: string;
  title: string;
  description: string;
  status: QuizStatus;
  settings: Pick<QuizSettings, "time_limit_seconds" | "results_visibility">;
  questions: PublicQuestion[];
}

export interface StartAttemptResult {
  submission_id: string;
  deadline_at: string | null;
  title: string;
  questions: PublicQuestion[];
}

// start_attempt returns one of: an error, an "already submitted" pointer (client then fetches the
// gated result), or a fresh/resumed attempt with questions.
export interface AlreadySubmitted {
  already_submitted: true;
  submission_id: string;
}
export type StartAttemptResponse = RpcError | AlreadySubmitted | StartAttemptResult;
export function isAlreadySubmitted(v: unknown): v is AlreadySubmitted {
  return typeof v === "object" && v !== null && (v as AlreadySubmitted).already_submitted === true;
}

export interface AnswerInput {
  question_id: string;
  selected_option_id: string | null;
}

// One row of a submitted result's per-question breakdown (revealed only when visible).
export interface ResultBreakdownRow {
  question_id: string;
  prompt: string;
  marks: number;
  position: number;
  selected_option_id: string | null;
  correct_option_id: string | null;
  awarded_marks: number;
  options: PublicOption[];
}

// submit_quiz / get_my_result union. `visible:false` means visibility gating hides the score.
export type ResultPayload =
  | { status: "in_progress"; deadline_at: string | null }
  | { status: "submitted"; visible: false }
  | {
      status: "submitted";
      visible: true;
      score: number;
      max_score: number;
      breakdown: ResultBreakdownRow[];
    };

// Creator results view (get_quiz_results).
export interface ResultSubmissionRow {
  submission_id: string;
  username: string | null;
  status: string;
  score: number | null;
  max_score: number | null;
  submitted_at: string | null;
}
export interface QuestionStatRow {
  question_id: string;
  prompt: string;
  marks: number;
  position: number;
  answered: number;
  correct: number;
}
export interface QuizResults {
  quiz: { id: string; title: string; status: QuizStatus; slug: string | null };
  submissions: ResultSubmissionRow[];
  question_stats: QuestionStatRow[];
}

// RPCs return { error: "..." } on the sad path; helper to detect it.
export interface RpcError {
  error: string;
}
export function isRpcError(v: unknown): v is RpcError {
  return typeof v === "object" && v !== null && typeof (v as RpcError).error === "string";
}
