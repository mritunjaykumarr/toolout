// Shared limits/labels for the redesigned Quiz builder UI. These are presentational only — they do
// not change what the data layer stores. Char limits are soft (the counter turns red past the max
// but nothing is truncated), matching the existing no-truncation behavior.

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 500;
export const PROMPT_MAX = 500;

export const RESULTS_VISIBILITY_LABELS: Record<string, string> = {
  immediate: "Immediately after submitting",
  after_close: "Only after I close the quiz",
  never: "Never (only I see scores)",
};

export const PRO_TIPS: string[] = [
  "Keep questions clear and concise. Simple language and unambiguous options make for fairer results.",
  "Aim for one clearly correct option per question. Plausible distractors are better than obvious throwaways.",
  "Set a time limit only when pacing matters — leave it blank for a relaxed, untimed quiz.",
];
