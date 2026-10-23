import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY?.trim();
const MAX_INPUT_LENGTH = 12_000;

const systemPrompt = `You are ToolOut Studio's writing-pattern reviewer. Assess whether a submitted passage contains patterns commonly associated with AI-assisted writing. This is an estimate, never proof of authorship.

Return valid JSON only, with this exact shape:
{"aiLikelihood":number,"summary":string,"signals":string[]}

Rules:
- aiLikelihood is an integer from 0 to 100.
- Do not state that you can prove who wrote the text.
- Base the estimate only on observable writing patterns: repetition, predictable structure, generic transitions, unusual uniformity, specificity, and variation.
- Do not invent facts about the author or source.
- summary must be one concise, calibrated sentence.
- signals contains 0 to 4 short, evidence-oriented observations from the supplied text.`;

export async function POST(request: NextRequest) {
  if (!OPENROUTER_API_KEY) return NextResponse.json({ error: "AI checking is not configured yet." }, { status: 503 });

  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) return NextResponse.json({ error: "There is no text to check." }, { status: 400 });
    if (text.length > MAX_INPUT_LENGTH) return NextResponse.json({ error: `Check up to ${MAX_INPUT_LENGTH.toLocaleString()} characters per page.` }, { status: 400 });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://www.toolout.online",
        "X-Title": "ToolOut Studio AI Checker",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: text }],
        temperature: 0,
        max_tokens: 500,
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("AI checker provider error", response.status, data);
      return NextResponse.json({ error: "The writing review service is busy. Please try again." }, { status: 503 });
    }

    const content = data?.choices?.[0]?.message?.content;
    const review = typeof content === "string" ? JSON.parse(content) : null;
    const aiLikelihood = Math.round(Number(review?.aiLikelihood));
    if (!Number.isFinite(aiLikelihood)) throw new Error("Invalid analysis response");
    return NextResponse.json({
      aiLikelihood: Math.max(0, Math.min(100, aiLikelihood)),
      humanLike: Math.max(0, Math.min(100, 100 - aiLikelihood)),
      summary: typeof review.summary === "string" ? review.summary : "Writing-pattern estimate completed.",
      signals: Array.isArray(review.signals) ? (review.signals as unknown[]).filter((signal): signal is string => typeof signal === "string").slice(0, 4) : [],
      words: text.split(/\s+/).filter(Boolean).length,
    });
  } catch (error) {
    console.error("AI checker error", error);
    return NextResponse.json({ error: "Unable to review this text right now." }, { status: 502 });
  }
}
