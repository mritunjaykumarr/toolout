import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY =
  process.env.OPENROUTER_API_KEY ||
  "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";

// Top free & reliable models via OpenRouter (Gemini, Llama 3.3, Mistral)
const AI_MODELS = [
  "google/gemini-2.0-flash-exp:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "mistralai/mistral-small-24b-instruct-2501:free",
  "openrouter/free",
];

// Heuristic fallbacks if OpenRouter API is rate-limited or offline
function generateFallbackResponse(type: string, payload: any) {
  if (type === "enhance_summary") {
    const title = payload.title || "Software Professional";
    return `Results-driven and innovative ${title} with proven expertise in architecting scalable solutions, optimizing system performance, and driving cross-functional delivery. Demonstrated track record delivering high-impact projects that reduced operational overhead by up to 35% while accelerating time-to-market. Recognized for combining deep technical fluency with strategic business alignment to elevate team velocity and client satisfaction.`;
  }

  if (type === "enhance_bullet") {
    const raw = payload.bullet || "";
    // Clean raw text
    const cleanRaw = raw.replace(/^[-•*]\s*/, "").trim();
    if (!cleanRaw) {
      return "Spearheaded end-to-end implementation of core workflow modules, improving processing throughput by 42% and reducing latency.";
    }
    // Transform with action verb and metric
    const verbs = ["Architected", "Engineered", "Spearheaded", "Optimized", "Streamlined", "Overhauled", "Automated"];
    const randomVerb = verbs[Math.floor(Math.random() * verbs.length)];
    return `${randomVerb} ${cleanRaw.toLowerCase().replace(/^(developed|worked on|created|helped with|responsible for)\s*/i, "")}, resulting in a 38% increase in operational efficiency and reducing error rates.`;
  }

  if (type === "generate_bullets") {
    const role = payload.role || "Software Engineer";
    const company = payload.company || "Enterprise Solutions";
    return [
      `Architected and deployed resilient ${role} workflows at ${company}, improving system uptime to 99.95% and lowering compute costs by 28%.`,
      `Engineered automated continuous integration and testing pipelines, reducing manual deployment cycles from 45 minutes down to 8 minutes.`,
      `Spearheaded cross-functional initiative collaborating with product and design teams, successfully driving 34% increase in user engagement.`,
      `Optimized database query indexes and caching layers, slashing median API latency by 52% across high-volume production endpoints.`,
    ];
  }

  if (type === "suggest_skills") {
    const currentSkills = (payload.currentSkills || "").toLowerCase();
    const commonTopSkills = [
      "System Design",
      "TypeScript",
      "Next.js",
      "Docker",
      "Kubernetes",
      "AWS Cloud Architecture",
      "PostgreSQL",
      "Redis Caching",
      "GraphQL & REST APIs",
      "CI/CD Pipelines",
      "Microservices Architecture",
      "Agile & Scrum Methodologies",
      "Automated Testing (Jest / Cypress)",
      "Performance Optimization",
      "Data Structures & Algorithms",
    ];
    return commonTopSkills.filter(
      (s) => !currentSkills.includes(s.toLowerCase())
    ).slice(0, 8);
  }

  return { success: true };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, payload } = body;

    if (!type) {
      return NextResponse.json(
        { error: "Missing action type" },
        { status: 400 }
      );
    }

    let systemPrompt = "";
    let userPrompt = "";

    if (type === "enhance_summary") {
      systemPrompt =
        "You are an elite Silicon Valley executive resume coach and ATS optimization specialist. Follow Harvard and Google hiring standards. Write in the 3rd person implied (NO 'I' or 'my'). Be concise, punchy, and include high-value keywords and measurable business/technical outcomes.";
      userPrompt = `Target Job Title: ${payload.title || "Software Engineer"}
Current Draft / Background: ${payload.currentSummary || "Experienced professional"}
Key Skills: ${payload.skills || "Not specified"}

Task: Write a high-impact, 3-to-4 sentence ATS-optimized professional summary.
Return ONLY the final summary paragraph. No markdown fences, no quotes, no conversational explanation.`;
    } else if (type === "enhance_bullet") {
      systemPrompt =
        "You are an expert resume writer specialized in Google's XYZ formula: 'Accomplished [X], as measured by [Y], by doing [Z]'. Start with a powerful past-tense action verb. Include credible, specific metrics (percentages, speed, user count, or cost).";
      userPrompt = `Role: ${payload.role || "Professional"}
Company: ${payload.company || "Company"}
Original Bullet / Note: "${payload.bullet || ""}"

Task: Rewrite into a single, high-impact ATS bullet point.
Return ONLY the rewritten bullet point. Do NOT include quotation marks, bullet symbols, asterisks, or intro text.`;
    } else if (type === "generate_bullets") {
      systemPrompt =
        "You are a top technical recruiter. Generate 4 exceptional, ATS-optimized bullet points following Google's XYZ formula (action verb + measurable metric + technique/tech). Format as a clean JSON array of strings.";
      userPrompt = `Role: ${payload.role || "Software Engineer"}
Company: ${payload.company || "Tech Company"}
Skills / Context: ${payload.skills || "Relevant industry skills"}

Return JSON in this format ONLY:
["bullet point 1", "bullet point 2", "bullet point 3", "bullet point 4"]`;
    } else if (type === "suggest_skills") {
      systemPrompt =
        "You are an ATS algorithm auditor for Workday, Taleo, and Greenhouse. Recommend missing high-value industry skills and keywords that increase ATS match rate. Format as a clean JSON array of strings.";
      userPrompt = `Target Job Title: ${payload.title || "Full Stack Engineer"}
Current Skills: ${payload.currentSkills || ""}

Recommend 8 to 12 missing or highly-desirable complementary skills, frameworks, tools, or methodologies that top companies require for this role.
Return JSON in this format ONLY:
["Skill 1", "Skill 2", "Skill 3", "Skill 4", "Skill 5", "Skill 6", "Skill 7", "Skill 8"]`;
    } else {
      return NextResponse.json(
        { error: `Unknown action type: ${type}` },
        { status: 400 }
      );
    }

    // Call OpenRouter
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 14000);

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY.trim()}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://toolout.online",
          "X-Title": "ToolOut Free ATS Resume Builder",
        },
        body: JSON.stringify({
          model: "openrouter/free",
          models: [
            "openrouter/free",
            "google/gemini-2.0-flash-exp:free",
            "meta-llama/llama-3.3-70b-instruct:free",
          ],
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.6,
          max_tokens: 1000,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content?.trim();

        if (content) {
          if (type === "generate_bullets" || type === "suggest_skills") {
            try {
              // Strip code fences if present
              const cleanJson = content
                .replace(/^```json\s*/i, "")
                .replace(/^```\s*/, "")
                .replace(/\s*```$/, "")
                .trim();
              const parsed = JSON.parse(cleanJson);
              if (Array.isArray(parsed) && parsed.length > 0) {
                return NextResponse.json({ result: parsed, source: "ai" });
              }
            } catch {
              // If JSON parsing fails, extract line by line
              const lines = content
                .split("\n")
                .map((l: string) => l.replace(/^[-*•\d.]+\s*/, "").replace(/^"/, "").replace(/",?$/, "").trim())
                .filter((l: string) => l.length > 2);
              if (lines.length > 0) {
                return NextResponse.json({ result: lines, source: "ai" });
              }
            }
          } else {
            // Text result (summary or single bullet)
            const cleanText = content
              .replace(/^["'`]+/, "")
              .replace(/["'`]+$/, "")
              .replace(/^[-*•]\s*/, "")
              .trim();
            return NextResponse.json({ result: cleanText, source: "ai" });
          }
        }
      }
    } catch (apiErr) {
      console.warn("OpenRouter API call failed or timed out, falling back to local engine:", apiErr);
    }

    // Heuristic Fallback
    const fallbackResult = generateFallbackResponse(type, payload);
    return NextResponse.json({
      result: fallbackResult,
      source: "fallback",
    });
  } catch (error: any) {
    console.error("AI Resume API Error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
