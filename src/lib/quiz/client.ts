// Browser-side data layer for the Quiz Maker.
//
// Authoring (create/load/save/publish/close/delete) uses the browser Supabase client against
// RLS — the creator can only ever touch their own rows. Participant reads/writes go through the
// five security-definer RPCs (get_public_quiz / start_attempt / submit_quiz / get_my_result /
// get_quiz_results), which run as owner and return sanitized shapes. is_correct is never fetched
// through any participant path. See quiz.md §8–§9 and supabase/quiz.sql.

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AnswerInput,
  Option,
  PublicQuiz,
  Question,
  Quiz,
  QuizResults,
  QuizSettings,
  QuizSummary,
  QuizWithContent,
  QuestionDraft,
  ResultPayload,
  StartAttemptResponse,
} from "./types";

export const DEFAULT_SETTINGS: QuizSettings = {
  time_limit_seconds: null,
  results_visibility: "immediate",
  require_login: true,
};

// Short URL-safe slug (base62). crypto random, no dependency. Collisions are astronomically
// unlikely at length 8; publishQuiz still retries on the unique-constraint violation.
const SLUG_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function generateSlug(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) out += SLUG_ALPHABET[bytes[i] % SLUG_ALPHABET.length];
  return out;
}

async function requireUserId(): Promise<string> {
  const supabase = getSupabaseBrowserClient();
  const { data } = await supabase.auth.getUser();
  const id = data.user?.id;
  if (!id) throw new Error("You must be signed in.");
  return id;
}

// ---- Creator authoring (RLS) ----

export async function listMyQuizzes(): Promise<QuizSummary[]> {
  const supabase = getSupabaseBrowserClient();
  const { data: quizzes, error } = await supabase
    .from("quizzes")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  const rows = (quizzes ?? []) as Quiz[];

  // One extra query: submissions for all owned quizzes (RLS limits to owned), counted client-side.
  const { data: subs } = await supabase.from("submissions").select("quiz_id, status");
  const counts = new Map<string, number>();
  for (const s of (subs ?? []) as { quiz_id: string; status: string }[]) {
    if (s.status === "submitted") counts.set(s.quiz_id, (counts.get(s.quiz_id) ?? 0) + 1);
  }
  return rows.map((q) => ({ ...q, responseCount: counts.get(q.id) ?? 0 }));
}

export async function createQuiz(): Promise<Quiz> {
  const supabase = getSupabaseBrowserClient();
  const creator_id = await requireUserId();
  const { data, error } = await supabase
    .from("quizzes")
    .insert({ creator_id, title: "Untitled quiz", settings: DEFAULT_SETTINGS })
    .select("*")
    .single();
  if (error) throw error;
  return data as Quiz;
}

export async function loadQuizForEdit(quizId: string): Promise<QuizWithContent> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("quizzes")
    .select("*, questions(*, options(*))")
    .eq("id", quizId)
    .single();
  if (error) throw error;
  const quiz = data as QuizWithContent;
  // Sort nested content by position (RPC callers get pre-sorted jsonb; here we sort client-side).
  quiz.questions = ((quiz.questions ?? []) as (Question & { options: Option[] })[])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((q) => ({
      ...q,
      options: (q.options ?? []).slice().sort((a, b) => a.position - b.position),
    }));
  return quiz;
}

export interface SaveQuizInput {
  title: string;
  description: string;
  settings: QuizSettings;
  questions: QuestionDraft[];
}

// Explicit save. Updates quiz meta, then does a delete-and-reinsert of questions/options with the
// client-provided ids (cascade removes old options). Structural editing is only offered while the
// quiz is a draft, so this never disturbs a published quiz's live submissions.
export async function saveQuiz(quizId: string, input: SaveQuizInput): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  const { error: quizErr } = await supabase
    .from("quizzes")
    .update({
      title: input.title.trim() || "Untitled quiz",
      description: input.description,
      settings: input.settings,
      updated_at: new Date().toISOString(),
    })
    .eq("id", quizId);
  if (quizErr) throw quizErr;

  const { error: delErr } = await supabase.from("questions").delete().eq("quiz_id", quizId);
  if (delErr) throw delErr;

  if (input.questions.length === 0) return;

  const questionRows = input.questions.map((q, i) => ({
    id: q.id,
    quiz_id: quizId,
    prompt: q.prompt,
    marks: Number.isFinite(q.marks) && q.marks > 0 ? Math.floor(q.marks) : 1,
    position: i,
  }));
  const { error: qErr } = await supabase.from("questions").insert(questionRows);
  if (qErr) throw qErr;

  const optionRows = input.questions.flatMap((q) =>
    q.options.map((o, i) => ({
      id: o.id,
      question_id: q.id,
      label: o.label,
      is_correct: o.is_correct,
      position: i,
    })),
  );
  if (optionRows.length > 0) {
    const { error: oErr } = await supabase.from("options").insert(optionRows);
    if (oErr) throw oErr;
  }
}

// Publish: assign a unique slug + flip to published. Retries a few times on slug collision.
export async function publishQuiz(quizId: string): Promise<string> {
  const supabase = getSupabaseBrowserClient();
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = generateSlug();
    const { error } = await supabase
      .from("quizzes")
      .update({ slug, status: "published", updated_at: new Date().toISOString() })
      .eq("id", quizId);
    if (!error) return slug;
    // 23505 = unique_violation (slug clash) → try another slug.
    if ((error as { code?: string }).code === "23505") continue;
    throw error;
  }
  throw new Error("Could not generate a unique link. Please try again.");
}

export async function closeQuiz(quizId: string): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase
    .from("quizzes")
    .update({ status: "closed", updated_at: new Date().toISOString() })
    .eq("id", quizId);
  if (error) throw error;
}

export async function deleteQuiz(quizId: string): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from("quizzes").delete().eq("id", quizId);
  if (error) throw error;
}

// ---- Participant / results RPCs (security definer) ----

export async function getPublicQuiz(slug: string): Promise<PublicQuiz | null> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("get_public_quiz", { p_slug: slug });
  if (error) throw error;
  return (data as PublicQuiz | null) ?? null;
}

export async function startAttempt(slug: string): Promise<StartAttemptResponse> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("start_attempt", { p_slug: slug });
  if (error) throw error;
  return data as StartAttemptResponse;
}

export async function submitQuiz(
  submissionId: string,
  answers: AnswerInput[],
): Promise<ResultPayload | { error: string }> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("submit_quiz", {
    p_submission_id: submissionId,
    p_answers: answers,
  });
  if (error) throw error;
  return data as ResultPayload | { error: string };
}

export async function getMyResult(
  submissionId: string,
): Promise<ResultPayload | { error: string }> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("get_my_result", { p_submission_id: submissionId });
  if (error) throw error;
  return data as ResultPayload | { error: string };
}

export async function getQuizResults(quizId: string): Promise<QuizResults | { error: string }> {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.rpc("get_quiz_results", { p_quiz_id: quizId });
  if (error) throw error;
  return data as QuizResults | { error: string };
}
