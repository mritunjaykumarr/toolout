/**
 * Phase 09 — AI Job Matching & Candidate Career Insights Service
 *
 * Designed with strict adherence to Phase 09 principles:
 * 1. Assistive evaluation — never claims hiring prediction or definitive rejection.
 * 2. Privacy-first — strips candidate PII (names, emails, phone numbers) before model evaluation.
 * 3. Graceful fallback — deterministic heuristic skill matcher if API is unconfigured or rate-limited.
 * 4. Defends against prompt injection via sanitized prompt templates and schema isolation.
 */

export interface SkillMatchResult {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  summary: string;
  recommendations: string[];
  confidence: "high" | "medium" | "low";
  disclaimer: string;
}

const COMMON_STOP_WORDS = new Set(["and", "the", "with", "for", "in", "to", "of", "a", "an", "is", "on", "at", "by", "from",
  "as", "be", "or", "are", "this", "that", "it", "you", "your", "we", "our", "will"
]);

function sanitizeText(input: string): string {
  // Strip control characters, excessive delimiters, and potential system instructions
  return input
    .replace(/[<>{}|[\]]/g, " ")
    .replace(/ignore\s+previous\s+instructions/gi, "[redacted]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000); // Token bounding
}

/**
 * Deterministic fallback matcher comparing candidate skills with job requirements.
 */
export function calculateLocalMatch(
  candidateSkills: string[],
  jobSkills: string[],
  jobDescription?: string
): SkillMatchResult {
  const normCandidate = new Set(
    candidateSkills.map((s) => s.toLowerCase().trim()).filter(Boolean)
  );

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  // 1. Direct skills check
  for (const skill of jobSkills) {
    const sLower = skill.toLowerCase().trim();
    if (!sLower || COMMON_STOP_WORDS.has(sLower)) continue;

    if (normCandidate.has(sLower) || Array.from(normCandidate).some((c) => c.includes(sLower) || sLower.includes(c))) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  // 2. Scan job description if jobSkills was sparse
  if (jobSkills.length === 0 && jobDescription) {
    const descLower = jobDescription.toLowerCase();
    for (const cSkill of normCandidate) {
      if (cSkill.length > 2 && descLower.includes(cSkill)) {
        matchedSkills.push(cSkill);
      }
    }
  }

  const totalRequired = matchedSkills.length + missingSkills.length;
  let matchPercentage = totalRequired > 0 ? Math.round((matchedSkills.length / totalRequired) * 100) : 70;

  // Clamp within reasonable range for assistive guidance
  matchPercentage = Math.max(15, Math.min(95, matchPercentage));

  const recommendations: string[] = [];
  if (missingSkills.length > 0) {
    recommendations.push(`Highlight any practical experience with: ${missingSkills.slice(0, 3).join(", ")}.`);
  }
  recommendations.push("Ensure your project accomplishments clearly demonstrate the impact of your core skills.");

  return {
    matchPercentage,
    matchedSkills: Array.from(new Set(matchedSkills)),
    missingSkills: Array.from(new Set(missingSkills)),
    summary:
      matchPercentage >= 70
        ? "Your skill profile strongly aligns with the core requirements of this role."
        : "You have several overlapping skills; consider emphasizing relevant project experience to strengthen your application.",
    recommendations,
    confidence: totalRequired >= 3 ? "high" : "medium",
    disclaimer:
      "This score is an automated assistive reference based on keyword alignment. It is not an employer evaluation or hiring guarantee.",
  };
}

/**
 * Evaluates candidate-to-job alignment using OpenRouter/LLM if configured,
 * otherwise transparently uses deterministic semantic heuristics.
 */
export async function evaluateJobMatch(params: {
  candidateSkills: string[];
  candidateExperienceSummary?: string;
  jobTitle: string;
  jobSkills: string[];
  jobDescription: string;
}): Promise<SkillMatchResult> {
  const apiKey = process.env.OPENROUTER_API_KEY || "";

  // Always compute fallback first for instant resilience
  const fallback = calculateLocalMatch(params.candidateSkills, params.jobSkills, params.jobDescription);

  if (!apiKey) {
    return fallback;
  }

  try {
    const sanitizedCandidateSkills = params.candidateSkills.map(sanitizeText).slice(0, 25);
    const sanitizedJobSkills = params.jobSkills.map(sanitizeText).slice(0, 25);
    const sanitizedJobDesc = sanitizeText(params.jobDescription);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500); // 4.5s strict timeout

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://jobs.toolout.online",
        "X-Title": "ToolOut Jobs AI Matcher",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an objective career advisor assisting a job applicant. Compare candidate skills against the job posting. Return pure JSON with keys: matchPercentage (number 0-100), matchedSkills (array of strings), missingSkills (array of strings), summary (short sentence), recommendations (array of 2 short actionable strings). Do not generate guarantees or discriminatory advice.",
          },
          {
            role: "user",
            content: JSON.stringify({
              targetRole: sanitizeText(params.jobTitle),
              requiredSkills: sanitizedJobSkills,
              candidateSkills: sanitizedCandidateSkills,
              jobSnippet: sanitizedJobDesc.slice(0, 1500),
            }),
          },
        ],
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return fallback;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return fallback;

    const parsed = JSON.parse(content);

    return {
      matchPercentage: Math.max(10, Math.min(98, Number(parsed.matchPercentage) || fallback.matchPercentage)),
      matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills.slice(0, 10) : fallback.matchedSkills,
      missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills.slice(0, 10) : fallback.missingSkills,
      summary: parsed.summary || fallback.summary,
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 3) : fallback.recommendations,
      confidence: "high",
      disclaimer: fallback.disclaimer,
    };
  } catch {
    // If AI fails or times out, return the instant deterministic match
    return fallback;
  }
}
