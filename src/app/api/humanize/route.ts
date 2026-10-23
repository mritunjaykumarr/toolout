import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const MAX_INPUT_LENGTH = 12_000;
// Leave room for the platform limit while still allowing a couple of model attempts.
const REQUEST_BUDGET_MS = 52_000;
const ATTEMPT_TIMEOUT_MS = 38_000;

// Route segment config: allow the model fallbacks to run inside the platform limit.
export const maxDuration = 60;

// "openrouter/free" randomly routes between every free model, including tiny code and
// content-safety models that return no usable edit. Keep a short allowlist of free
// writing models and let OPENROUTER_HUMANIZER_MODEL override the first choice.
const FALLBACK_MODELS = [
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "dots-studio/dots-3-note-preview:free",
  "recursive/flint-v1.0:free",
  "poolside/laguna-s-2.1:free",
  "nvidia/nemotron-3.5-lightning:free",
  "openrouter/free",
];

const systemPrompt = `You are ToolOut's exacting human editor. Revise supplied writing so it sounds clear, natural, specific, and written by a thoughtful person.

Non-negotiable rules:
- Preserve the author's meaning, factual claims, point of view, tense, names, numbers, quotations, URLs, citations, and formatting intent.
- Never add experiences, sources, statistics, credentials, opinions, or details that are not in the input.
- Remove generic AI-sounding filler, repetitive sentence shapes, unnecessary headings, excessive formality, and empty transitions.
- Prefer concrete language, varied sentence length, natural contractions only where the original tone supports them, and clean active voice.
- Keep the output appropriate for the requested tone and audience. Do not make it sound slangy unless asked.
- Do not claim the output will evade AI detection or guarantee it was written by a human.
- Return only the edited text. No preface, commentary, labels, markdown fences, or quotation marks around the result.`;

type AttemptFailureKind = "timeout" | "busy" | "invalid" | "error";
type AttemptResult =
  | { ok: true; result: string }
  | { ok: false; kind: AttemptFailureKind; detail: string };

type OpenRouterResponse = {
  error?: { message?: string };
  choices?: Array<{
    finish_reason?: string;
    message?: { content?: unknown };
  }>;
};

function availableModels() {
  const configured = process.env.OPENROUTER_HUMANIZER_MODEL?.trim();
  return [...new Set(configured ? [configured, ...FALLBACK_MODELS] : FALLBACK_MODELS)];
}

function extractContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map((part: unknown) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part && typeof part.text === "string") return part.text;
      return "";
    }).join("");
  }
  return "";
}

function cleanRevision(content: string) {
  let result = content.trim();
  const fenced = result.match(/^```[\w-]*\s*\n([\s\S]*?)\n?```$/);
  if (fenced) result = fenced[1].trim();
  // Some models still prepend a short label despite the system prompt.
  result = result.replace(/^(?:revised|edited|humanized)(?:\s+(?:text|version|copy))?\s*:\s*/i, "").trim();
  return result;
}

function isAbortError(error: unknown) {
  return typeof error === "object" && error !== null && "name" in error
    && (error.name === "TimeoutError" || error.name === "AbortError");
}

async function requestRevision(model: string, text: string, tone: string, timeoutMs: number): Promise<AttemptResult> {
  // Reasoning models spend part of this budget on hidden reasoning, so give more
  // headroom than the input length alone would need.
  const maxTokens = Math.min(6000, Math.max(1600, Math.ceil(text.length / 3) + 1200));

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY.trim()}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://www.toolout.online",
        "X-Title": "ToolOut Natural Writing Editor",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Tone: ${tone}\n\nText to revise:\n${text}` },
        ],
        temperature: 0.35,
        max_tokens: maxTokens,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const raw = await response.text();
    let data: OpenRouterResponse;
    try {
      data = JSON.parse(raw) as OpenRouterResponse;
    } catch {
      return { ok: false, kind: "error", detail: `unreadable response (HTTP ${response.status})` };
    }

    if (!response.ok || data.error) {
      const detail = data.error?.message || raw.slice(0, 300);
      const kind: AttemptFailureKind = response.status === 429 || response.status >= 500 ? "busy" : "error";
      return { ok: false, kind, detail: `HTTP ${response.status}: ${detail}` };
    }

    const finishReason = data.choices?.[0]?.finish_reason;
    const content = extractContent(data.choices?.[0]?.message?.content);
    const result = cleanRevision(content);

    if (!result) {
      return { ok: false, kind: "invalid", detail: `empty content (finish: ${finishReason ?? "unknown"})` };
    }
    if (/^user safety\s*:/i.test(result)) {
      return { ok: false, kind: "invalid", detail: "model returned a safety verdict instead of an edit" };
    }
    if (finishReason === "length" || finishReason === "content_filter") {
      return { ok: false, kind: "invalid", detail: `unfinished revision (finish: ${finishReason})` };
    }
    // A one-line answer for a long passage is a summary or safety verdict, not a revision.
    if (text.length > 240 && result.length < Math.max(80, Math.round(text.length * 0.35))) {
      return { ok: false, kind: "invalid", detail: `revision too short (${result.length} chars for ${text.length})` };
    }

    return { ok: true, result };
  } catch (error) {
    if (isAbortError(error)) {
      return { ok: false, kind: "timeout", detail: `no response within ${Math.round(timeoutMs / 1000)}s` };
    }
    return { ok: false, kind: "error", detail: error instanceof Error ? error.message : "network error" };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const tone = typeof body.tone === "string" && body.tone.trim()
      ? body.tone.trim().slice(0, 40)
      : "Natural";

    if (!text) return NextResponse.json({ error: "Paste text to revise." }, { status: 400 });
    if (text.length > MAX_INPUT_LENGTH) {
      return NextResponse.json({ error: `Keep the text under ${MAX_INPUT_LENGTH.toLocaleString()} characters.` }, { status: 400 });
    }
    if (!OPENROUTER_API_KEY) return NextResponse.json({ error: "AI writing is not configured yet." }, { status: 503 });

    const deadline = Date.now() + REQUEST_BUDGET_MS;
    const failures: Array<{ model: string; kind: AttemptFailureKind; detail: string }> = [];

    for (const model of availableModels()) {
      const remaining = deadline - Date.now();
      if (remaining < 4_000) break;

      const attempt = await requestRevision(model, text, tone, Math.min(ATTEMPT_TIMEOUT_MS, remaining));
      if (attempt.ok) return NextResponse.json({ result: attempt.result });

      failures.push({ model, kind: attempt.kind, detail: attempt.detail });
    }

    console.error("Humanizer exhausted all models", failures);

    if (failures.some((failure) => /free-models-per-day/i.test(failure.detail))) {
      return NextResponse.json({ error: "The daily free writing limit has been reached. Please try again tomorrow." }, { status: 429 });
    }
    if (failures.length && failures.every((failure) => failure.kind === "timeout")) {
      return NextResponse.json({ error: "The writing model took too long to respond. Please try again in a moment." }, { status: 504 });
    }
    if (failures.length && failures.every((failure) => failure.kind === "busy" || failure.kind === "error")) {
      return NextResponse.json({ error: "The writing service is busy. Please try again in a moment." }, { status: 503 });
    }
    return NextResponse.json({ error: "The writing model returned an unusable revision. Please try again or shorten the text." }, { status: 502 });
  } catch (error) {
    console.error("Humanizer API error", error);
    return NextResponse.json({ error: "Unable to revise this text right now." }, { status: 500 });
  }
}
