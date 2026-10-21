import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const MAX_INPUT_LENGTH = 12_000;

const systemPrompt = `You are ToolOut's exacting human editor. Revise supplied writing so it sounds clear, natural, specific, and written by a thoughtful person.

Non-negotiable rules:
- Preserve the author's meaning, factual claims, point of view, tense, names, numbers, quotations, URLs, citations, and formatting intent.
- Never add experiences, sources, statistics, credentials, opinions, or details that are not in the input.
- Remove generic AI-sounding filler, repetitive sentence shapes, unnecessary headings, excessive formality, and empty transitions.
- Prefer concrete language, varied sentence length, natural contractions only where the original tone supports them, and clean active voice.
- Keep the output appropriate for the requested tone and audience. Do not make it sound slangy unless asked.
- Do not claim the output will evade AI detection or guarantee it was written by a human.
- Return only the edited text. No preface, commentary, labels, markdown fences, or quotation marks around the result.`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const tone = typeof body.tone === "string" ? body.tone : "Natural";

    if (!text) return NextResponse.json({ error: "Paste text to revise." }, { status: 400 });
    if (text.length > MAX_INPUT_LENGTH) {
      return NextResponse.json({ error: `Keep the text under ${MAX_INPUT_LENGTH.toLocaleString()} characters.` }, { status: 400 });
    }
    if (!OPENROUTER_API_KEY) return NextResponse.json({ error: "AI writing is not configured yet." }, { status: 503 });

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY.trim()}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://www.toolout.online",
        "X-Title": "ToolOut Natural Writing Editor",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        models: ["openrouter/free", "meta-llama/llama-3.3-70b-instruct:free", "google/gemini-2.0-flash-exp:free"],
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Tone: ${tone}\n\nText to revise:\n${text}` },
        ],
        temperature: 0.35,
        max_tokens: 2400,
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (!response.ok) {
      console.error("OpenRouter humanizer error", response.status, await response.text());
      return NextResponse.json({ error: "The writing service is busy. Please try again." }, { status: 503 });
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content?.trim();
    if (!result) return NextResponse.json({ error: "No revision was returned. Please try again." }, { status: 502 });

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Humanizer API error", error);
    return NextResponse.json({ error: "Unable to revise this text right now." }, { status: 500 });
  }
}
