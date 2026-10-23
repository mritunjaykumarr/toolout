import { NextRequest, NextResponse } from "next/server";

const MAX_INPUT_LENGTH = 12_000;
const BOILERPLATE = [
  "in conclusion", "moreover", "furthermore", "it is important to note", "delve into",
  "in today's", "landscape", "seamless", "leverage", "comprehensive", "robust",
  "as an ai", "not only", "plays a crucial role",
];

function clamp(value: number) { return Math.max(0, Math.min(100, Math.round(value))); }

function calculateEstimate(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const words = normalized.toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
  const sentences = normalized.split(/[.!?]+(?:\s|$)/).map(sentence => sentence.trim()).filter(Boolean);
  const wordCount = words.length;
  const sentenceLengths = sentences.map(sentence => (sentence.match(/[\p{L}\p{N}']+/gu) || []).length).filter(Boolean);
  const meanLength = sentenceLengths.reduce((sum, length) => sum + length, 0) / Math.max(1, sentenceLengths.length);
  const variance = sentenceLengths.reduce((sum, length) => sum + (length - meanLength) ** 2, 0) / Math.max(1, sentenceLengths.length);
  const variation = Math.sqrt(variance) / Math.max(1, meanLength);
  const uniqueRatio = new Set(words).size / Math.max(1, wordCount);
  const bigrams = new Map<string, number>();
  for (let index = 0; index < words.length - 1; index += 1) {
    const bigram = `${words[index]} ${words[index + 1]}`;
    bigrams.set(bigram, (bigrams.get(bigram) || 0) + 1);
  }
  const repeatedBigrams = [...bigrams.values()].filter(count => count > 1).reduce((sum, count) => sum + count - 1, 0);
  const boilerplateMatches = BOILERPLATE.filter(phrase => normalized.toLowerCase().includes(phrase));

  // A transparent writing-pattern score, not an authorship claim. Short passages are intentionally damped.
  const uniformity = clamp((0.42 - variation) * 90);
  const repetition = clamp((repeatedBigrams / Math.max(1, wordCount)) * 500);
  const lowDiversity = clamp((0.48 - uniqueRatio) * 100);
  const boilerplate = clamp(boilerplateMatches.length * 24);
  // A short sample cannot establish authorship, but clear boilerplate should still be visible.
  const evidenceWeight = Math.min(1, 0.35 + wordCount / 185);
  const aiLikelihood = clamp((uniformity * 0.22 + repetition * 0.28 + lowDiversity * 0.18 + boilerplate * 0.55) * evidenceWeight);
  const signals: string[] = [];
  if (wordCount < 120) signals.push("Short sample: this estimate has limited evidence.");
  if (uniformity >= 15) signals.push("Sentence lengths are relatively uniform.");
  if (repeatedBigrams >= 8) signals.push("Repeated word-pair patterns appear in the passage.");
  if (boilerplateMatches.length) signals.push(`Generic transition or promotional phrasing found: ${boilerplateMatches.slice(0, 2).join(", ")}.`);
  if (!signals.length) signals.push("No strong repetitive or boilerplate pattern was found by this review.");

  return {
    aiLikelihood,
    humanLike: 100 - aiLikelihood,
    words: wordCount,
    summary: aiLikelihood >= 50 ? "This passage shows several patterns the ToolOut checker associates with formulaic AI-assisted writing." : "This passage shows limited formulaic-pattern evidence in the ToolOut checker.",
    signals: signals.slice(0, 4),
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) return NextResponse.json({ error: "There is no text to check." }, { status: 400 });
    if (text.length > MAX_INPUT_LENGTH) return NextResponse.json({ error: `Check up to ${MAX_INPUT_LENGTH.toLocaleString()} characters per section.` }, { status: 400 });
    return NextResponse.json(calculateEstimate(text));
  } catch (error) {
    console.error("AI checker error", error);
    return NextResponse.json({ error: "Unable to review this text right now." }, { status: 500 });
  }
}
