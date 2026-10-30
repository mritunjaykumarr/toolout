import { extractText } from "unpdf";

export interface ParsedResumeProfile {
  full_name?: string;
  headline?: string;
  phone?: string;
  email?: string;
  city?: string;
  state?: string;
  country?: string;
  experience_years?: number;
  primary_role?: string;
  skills: string[];
  bio?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  current_company?: string;
  current_job_title?: string;
  employment_status?: "employed" | "unemployed" | "student" | "freelancer" | "notice_period";
  experiences?: Array<{
    company_name: string;
    job_title: string;
    start_date: string;
    end_date?: string;
    is_current: boolean;
    responsibilities?: string;
    technologies: string[];
  }>;
  education?: Array<{
    institution_name: string;
    degree: string;
    field_of_study?: string;
    start_date: string;
    end_date?: string;
    is_current: boolean;
  }>;
}

/**
 * Extracts raw textual representation from a PDF or plain text buffer.
 */
export async function extractResumeText(
  fileBuffer: Buffer,
  mimeType: string
): Promise<string> {
  if (mimeType === "application/pdf") {
    try {
      const result = await extractText(new Uint8Array(fileBuffer));
      const fullText = Array.isArray(result.text) ? result.text.join("\n") : String(result.text || "");
      if (fullText.trim().length > 0) {
        return fullText;
      }
    } catch (err) {
      console.warn("[Resume Text Extraction] unpdf error:", err);
    }
  }

  // Fallback for doc/docx/plain text or unpdf fallback: parse printable ascii/utf-8 text chunks
  const rawStr = fileBuffer.toString("utf-8");
  // Clean null bytes and unprintable characters while keeping normal text
  const cleaned = rawStr.replace(/[^\x20-\x7E\t\n\r\u00A0-\u024F\u1E00-\u1EFF]/g, " ");
  return cleaned;
}

/**
 * Fallback regex & rule-based parser that guarantees basic fields even when AI is unavailable.
 */
export function heuristicResumeParser(text: string): ParsedResumeProfile {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // Email extraction
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : undefined;

  // Phone extraction (international or standard)
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : undefined;

  // LinkedIn & GitHub URLs
  const linkedinMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);

  // Name heuristic (typically top 1-3 lines, 2-4 words, alphabetic)
  let full_name: string | undefined;
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    if (
      line.length > 2 &&
      line.length < 50 &&
      !line.includes("@") &&
      !line.includes("http") &&
      !line.includes("Resume") &&
      !line.includes("Curriculum") &&
      /^[a-zA-Z\s.-]+$/.test(line)
    ) {
      full_name = line;
      break;
    }
  }

  // Skill keyword dictionary extraction
  const KNOWN_SKILLS = [
    "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular", "Node.js", "Express",
    "Python", "Django", "FastAPI", "Flask", "Java", "Spring Boot", "Kotlin", "Swift",
    "Go", "Rust", "C++", "C#", ".NET", "PHP", "Laravel", "Ruby", "Rails",
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Supabase", "Firebase",
    "AWS", "GCP", "Azure", "Docker", "Kubernetes", "CI/CD", "Git", "GitHub", "Linux",
    "HTML", "CSS", "Tailwind CSS", "GraphQL", "REST API", "Microservices",
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "NLP", "Pandas"
  ];

  const matchedSkills: string[] = [];
  const lowerText = text.toLowerCase();
  for (const skill of KNOWN_SKILLS) {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(lowerText)) {
      matchedSkills.push(skill);
    }
  }

  return {
    full_name,
    email,
    phone,
    linkedin_url: linkedinMatch ? linkedinMatch[0] : undefined,
    github_url: githubMatch ? githubMatch[0] : undefined,
    skills: matchedSkills,
    headline: matchedSkills.length > 0 ? `${matchedSkills.slice(0, 3).join(" / ")} Engineer` : undefined,
  };
}

/**
 * Parses resume text into structured candidate profile data using OpenRouter AI
 * with heuristic regex fallback.
 */
export async function parseResumeWithAI(rawText: string): Promise<ParsedResumeProfile> {
  const boundedText = rawText.slice(0, 8000).replace(/[<>{}|[\]]/g, " ").trim();
  const apiKey = (process.env.OPENROUTER_API_KEY || "").trim();

  // If no AI key available, use deterministic heuristic parser
  if (!apiKey) {
    return heuristicResumeParser(boundedText);
  }

  const prompt = `You are an expert ATS (Applicant Tracking System) resume parser. 
Extract the candidate's professional profile from the resume text provided below into a strictly valid JSON object.

Output ONLY a JSON object conforming to this TypeScript schema:
{
  "full_name": string or null,
  "headline": string or null, // e.g. "Senior Full-Stack Engineer"
  "phone": string or null,
  "email": string or null,
  "city": string or null,
  "state": string or null,
  "country": string or null,
  "experience_years": number or null, // Total years of professional experience
  "primary_role": string or null, // Main job title category e.g. "Software Engineer"
  "skills": string[], // List of technical and professional skills
  "bio": string or null, // 2-3 sentence executive summary of the candidate
  "linkedin_url": string or null,
  "github_url": string or null,
  "portfolio_url": string or null,
  "current_company": string or null,
  "current_job_title": string or null,
  "employment_status": "employed" | "unemployed" | "student" | "freelancer" | "notice_period" | null,
  "experiences": [
    {
      "company_name": string,
      "job_title": string,
      "start_date": string, // "YYYY-MM" or "YYYY"
      "end_date": string or null,
      "is_current": boolean,
      "responsibilities": string,
      "technologies": string[]
    }
  ],
  "education": [
    {
      "institution_name": string,
      "degree": string,
      "field_of_study": string or null,
      "start_date": string,
      "end_date": string or null,
      "is_current": boolean
    }
  ]
}

Resume Text:
"""
${boundedText}
"""`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://jobs.toolout.online",
        "X-Title": "ToolOut Jobs Resume Parser",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-001",
        messages: [
          {
            role: "system",
            content: "You are a professional ATS resume extraction engine. Return ONLY pure valid JSON without markdown fences or additional commentary.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.1,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn(`[Resume Parser AI Error] Status: ${response.status}. Falling back to heuristic.`);
      return heuristicResumeParser(boundedText);
    }

    const json = await response.json();
    const content = json.choices?.[0]?.message?.content;
    if (!content) {
      return heuristicResumeParser(boundedText);
    }

    // Clean any accidental markdown code block wrapper
    const cleaned = content.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed: ParsedResumeProfile = JSON.parse(cleaned);

    // Merge with regex detections for safety
    const fallback = heuristicResumeParser(boundedText);
    return {
      full_name: parsed.full_name || fallback.full_name,
      headline: parsed.headline || fallback.headline,
      phone: parsed.phone || fallback.phone,
      email: parsed.email || fallback.email,
      city: parsed.city,
      state: parsed.state,
      country: parsed.country,
      experience_years: typeof parsed.experience_years === "number" ? parsed.experience_years : undefined,
      primary_role: parsed.primary_role,
      skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : fallback.skills,
      bio: parsed.bio,
      linkedin_url: parsed.linkedin_url || fallback.linkedin_url,
      github_url: parsed.github_url || fallback.github_url,
      portfolio_url: parsed.portfolio_url,
      current_company: parsed.current_company,
      current_job_title: parsed.current_job_title,
      employment_status: parsed.employment_status,
      experiences: Array.isArray(parsed.experiences) ? parsed.experiences : [],
      education: Array.isArray(parsed.education) ? parsed.education : [],
    };
  } catch (err) {
    console.warn("[Resume Parser AI Exception] Falling back to heuristic parser:", err);
    return heuristicResumeParser(boundedText);
  }
}

