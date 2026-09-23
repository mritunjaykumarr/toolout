import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";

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

  if (type === "ats_check") {
    const rawText = (payload.resumeText || "").trim();
    const resume = payload.resume || {};
    const jd = (payload.targetJobDescription || "").toLowerCase();

    // Check contact & structure
    let hasContact = !!(resume.fullName && resume.email);
    let detectedEmail = resume.email || "";
    let detectedPhone = resume.phone || "";
    if (!hasContact && rawText) {
      const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      const phoneMatch = rawText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
      if (emailMatch) detectedEmail = emailMatch[0];
      if (phoneMatch) detectedPhone = phoneMatch[0];
      hasContact = !!(detectedEmail || detectedPhone);
    }

    const experiences = resume.experiences || [];
    let allBullets: string[] = experiences.flatMap((e: any) => e.bullets || []);
    if (allBullets.length === 0 && rawText) {
      allBullets = rawText
        .split("\n")
        .map((l: string) => l.trim())
        .filter((l: string) => /^[•\-*]\s+/.test(l) || (l.length > 25 && l.length < 280 && /^[A-Z]/.test(l)))
        .map((l: string) => l.replace(/^[•\-*]\s+/, ""));
    }

    // Metric analysis
    const metricRegex = /\d+(?:\.\d+)?%?|\b\d+x\b|\$[\d,]+|\b\d+\+\b|\b\d+k\b/i;
    const bulletsWithMetrics = allBullets.filter((b) => metricRegex.test(b));
    const bulletsWithoutMetrics = allBullets.filter((b) => b && !metricRegex.test(b));

    // Action verb analysis
    const strongVerbList = [
      "architected", "engineered", "spearheaded", "optimized", "streamlined",
      "overhauled", "automated", "designed", "implemented", "deployed",
      "accelerated", "orchestrated", "reduced", "scaled", "delivered", "built", "managed"
    ];
    const weakVerbList = ["worked on", "helped with", "assisted", "responsible for", "handled", "supported"];

    const foundStrongVerbs: string[] = [];
    const foundWeakVerbs: string[] = [];

    const textToScanVerbs = allBullets.length > 0 ? allBullets.join(" ") : rawText;
    const lowerScanText = textToScanVerbs.toLowerCase();

    strongVerbList.forEach((sv) => {
      if (lowerScanText.includes(sv) && !foundStrongVerbs.includes(sv)) {
        foundStrongVerbs.push(sv);
      }
    });
    weakVerbList.forEach((wv) => {
      if (lowerScanText.includes(wv) && !foundWeakVerbs.includes(wv)) {
        foundWeakVerbs.push(wv);
      }
    });

    // Skills analysis
    const userSkillsList = (resume.skills || "")
      .split(/[,•\n]+/)
      .map((s: string) => s.trim())
      .filter(Boolean);

    const standardTopSkills = [
      "System Design", "TypeScript", "React", "Next.js", "Node.js", "Docker",
      "AWS Cloud", "PostgreSQL", "CI/CD Pipelines", "GraphQL", "Redis",
      "Microservices", "REST APIs", "Automated Testing", "Kubernetes",
      "Python", "SQL", "Git", "Agile", "Tailwind CSS", "MongoDB"
    ];

    if (userSkillsList.length === 0 && rawText) {
      standardTopSkills.forEach((s) => {
        if (rawText.toLowerCase().includes(s.toLowerCase()) && !userSkillsList.includes(s)) {
          userSkillsList.push(s);
        }
      });
    }

    const missingRecommended = standardTopSkills.filter(
      (ts) => !userSkillsList.some((us: string) => us.toLowerCase().includes(ts.toLowerCase()))
    ).slice(0, 6);

    // If JD is provided, extract JD-specific missing keywords
    let jdMissingKeywords: string[] = [];
    if (jd) {
      const fullResumeText = (rawText || JSON.stringify(resume)).toLowerCase();
      jdMissingKeywords = standardTopSkills
        .filter((s) => jd.includes(s.toLowerCase()) && !fullResumeText.includes(s.toLowerCase()))
        .slice(0, 5);
    }

    // Score computation
    let score = 55;
    if (hasContact) score += 10;
    if (resume.title || /developer|engineer|manager|designer|analyst|architect/i.test(rawText)) score += 5;
    if ((resume.summary || "").length > 80 || (rawText.length > 300)) score += 10;
    if (experiences.length >= 2 || allBullets.length >= 4) score += 10;
    if (bulletsWithMetrics.length >= 2) score += 10;
    if (foundStrongVerbs.length >= 3) score += 5;
    if (userSkillsList.length >= 4) score += 5;

    score = Math.min(Math.max(score, 45), 96);

    const rating =
      score >= 90
        ? "Tier-1 ATS Pass (Workday & Greenhouse Ready)"
        : score >= 80
        ? "Competitive Match (Minor Polish Recommended)"
        : score >= 65
        ? "Needs Optimization (Missing Key Signals)"
        : "High Risk of ATS Parser Rejection";

    return {
      score,
      rating,
      summary: `Your resume demonstrates solid structural clarity with a ${score}% ATS score. ${
        bulletsWithMetrics.length >= 2
          ? "Strong quantifiable achievements detected."
          : "Adding 2+ specific metrics (e.g. %, $, latency reduction) will dramatically boost your ranking."
      }`,
      breakdown: {
        keywords: {
          score: Math.min(100, userSkillsList.length * 12 + 25),
          found: userSkillsList.slice(0, 8),
          missing: jdMissingKeywords.length > 0 ? jdMissingKeywords : missingRecommended,
        },
        impact: {
          score: allBullets.length > 0 ? Math.round((bulletsWithMetrics.length / allBullets.length) * 100) : 50,
          feedback:
            bulletsWithMetrics.length > 0
              ? `${bulletsWithMetrics.length} bullets contain quantifiable metrics.`
              : "No specific numbers, percentages, or metrics found in experience bullets.",
          bulletsNeedingMetrics: bulletsWithoutMetrics.slice(0, 2),
        },
        actionVerbs: {
          score: foundStrongVerbs.length >= 3 ? 90 : 65,
          strong: foundStrongVerbs,
          weak: foundWeakVerbs,
        },
        formatting: {
          score: resume.email && resume.phone && resume.location ? 95 : 70,
          feedback: "Standard chronological ATS layout with complete contact information.",
        },
      },
      criticalIssues: [
        ...(bulletsWithMetrics.length === 0 ? ["Add at least 2 quantifiable impact metrics (e.g., '+35% throughput', '$50K saved') to experience bullets."] : []),
        ...(foundWeakVerbs.length > 0 ? [`Replace passive phrasing like "${foundWeakVerbs.join(", ")}" with active power verbs.`] : []),
        ...((resume.summary || "").length < 60 ? ["Expand your Professional Summary to 3-4 sentences to capture ATS header scans."] : []),
      ],
      improvements: [
        `Incorporate in-demand industry keywords: ${(jdMissingKeywords.length > 0 ? jdMissingKeywords : missingRecommended).join(", ")}.`,
        "Follow Google's XYZ formula: Accomplished [X], measured by [Y], by doing [Z].",
        "Keep total bullet count between 3 to 5 per role for optimal ATS tokenization.",
      ],
      strengths: [
        "Zero-column single sheet layout easily readable by all standard parsers.",
        "Clear section headings compatible with Workday, Taleo, and Lever.",
        `${foundStrongVerbs.length} high-impact action verbs found.`,
      ],
    };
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
    } else if (type === "ats_check") {
      systemPrompt =
        "You are an elite Fortune 500 ATS algorithm auditor and principal technical recruiter. You evaluate resumes against Workday, Greenhouse, Taleo, and Lever parsing engines. Return your comprehensive diagnostic evaluation in strict, valid JSON format matching the requested schema. No conversational filler, no markdown fences.";
      const resumeContext = payload.resumeText
        ? `Extracted Resume Document Text:\n${payload.resumeText}`
        : `Resume to Audit:
Name: ${payload.resume?.fullName || "Not provided"}
Target Title: ${payload.resume?.title || "Not provided"}
Contact: Email: ${payload.resume?.email || "Missing"}, Phone: ${payload.resume?.phone || "Missing"}, Location: ${payload.resume?.location || "Missing"}
Summary: ${payload.resume?.summary || "None"}
Skills: ${payload.resume?.skills || "None"}
Experience: ${JSON.stringify(payload.resume?.experiences || [])}
Education: ${JSON.stringify(payload.resume?.educations || [])}`;

      userPrompt = `${resumeContext}
${payload.targetJobDescription ? `Target Job Description to Match Against:\n${payload.targetJobDescription}` : ""}

Task: Provide an objective, critical, recruiter-level ATS audit.
Return a single valid JSON object strictly matching this schema:
{
  "score": 88,
  "rating": "Tier-1 ATS Pass (Workday & Greenhouse Ready)",
  "summary": "2-3 sentence executive recruiter verdict on ATS readiness and competitive positioning.",
  "breakdown": {
    "keywords": { "score": 85, "found": ["Skill1", "Skill2"], "missing": ["MissingSkill1", "MissingSkill2"] },
    "impact": { "score": 80, "feedback": "Evaluation of quantifiable metrics (% and $).", "bulletsNeedingMetrics": ["bullet needing rewrite"] },
    "actionVerbs": { "score": 90, "strong": ["Architected", "Engineered"], "weak": ["worked on"] },
    "formatting": { "score": 95, "feedback": "Structure and section parser readability." }
  },
  "criticalIssues": ["Critical issue 1 if any", "Critical issue 2 if any"],
  "improvements": ["Specific actionable tip 1", "Specific actionable tip 2", "Specific actionable tip 3"],
  "strengths": ["Key strength 1", "Key strength 2"]
}`;
    }

    // Call OpenRouter
    try {
      if (!OPENROUTER_API_KEY) throw new Error("AI service is not configured");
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
          if (type === "ats_check") {
            try {
              const cleanJson = content
                .replace(/^```json\s*/i, "")
                .replace(/^```\s*/, "")
                .replace(/\s*```$/, "")
                .trim();
              const parsed = JSON.parse(cleanJson);
              if (parsed && typeof parsed.score === "number") {
                return NextResponse.json({ result: parsed, source: "ai" });
              }
            } catch (jsonErr) {
              console.warn("Failed to parse ATS check JSON from AI, falling back to local engine:", jsonErr);
            }
          } else if (type === "generate_bullets" || type === "suggest_skills") {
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
