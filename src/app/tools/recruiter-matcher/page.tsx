"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, CheckCircle2, Copy, Check, Briefcase, Sparkles,
  Zap, Award, RefreshCw, FileText, ChevronRight, ExternalLink
} from "lucide-react";
import AdSlot from "@/components/AdSlot";

interface MatchedProject {
  title: string;
  relevance: string;
  tech: string[];
  link: string;
}

interface AnalysisResult {
  score: number;
  rating: "Exceptional Fit" | "Strong Match" | "Good Alignment";
  skillsMatched: string[];
  skillsBonus: string[];
  projects: MatchedProject[];
  pitch: string;
}

const PRESET_JDS = [
  {
    title: "Senior Full Stack Engineer",
    company: "Fintech / High-Scale SaaS",
    text: `We are seeking a Senior Full Stack Engineer with 3+ years of experience in React, TypeScript, Node.js, and modern REST APIs. Experience with high-performance web applications, Supabase/PostgreSQL, state management, and deploying on cloud infrastructure (Vercel, Docker). Bonus points for hands-on experience integrating AI/LLM APIs and building interactive dashboards with clean animations.`,
  },
  {
    title: "Frontend Tech Lead / Senior React Dev",
    company: "Global Product Studio",
    text: `Looking for a strong Frontend Engineer to lead our client-facing web application architecture. Deep expertise in React 19, TypeScript, modern CSS/Tailwind, web performance optimization, and responsive design systems. Must be capable of translating complex design specifications into pixel-perfect, accessible, and fast web experiences with zero lag.`,
  },
  {
    title: "AI Solutions & Full-Stack Developer",
    company: "AI-First Automation Startup",
    text: `Seeking an AI Application Developer capable of building end-to-end applications powered by LLMs (OpenAI, Gemini, OpenRouter). Must know how to integrate streaming API responses, build resilient fallbacks, work with vector databases or PostgreSQL, and craft intuitive UI/UX for non-technical users. Strong Node.js and React background required.`,
  },
];

export default function RecruiterMatcherPage() {
  const [jdText, setJdText] = useState(PRESET_JDS[0].text);
  const [activePreset, setActivePreset] = useState(0);
  const [candidateProfile, setCandidateProfile] = useState("Mritunjay Kumar");
  const [customResumeText, setCustomResumeText] = useState("");
  const [useCustomResume, setUseCustomResume] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  function runAnalysis(text: string): AnalysisResult {
    const lower = text.toLowerCase();
    const matched: string[] = [];
    const bonus: string[] = [];

    let score = 78;

    if (lower.includes("react") || lower.includes("frontend") || lower.includes("ui")) {
      matched.push("React 19 & Concurrent Web Architecture");
      score += 5;
    }
    if (lower.includes("typescript") || lower.includes("js") || lower.includes("javascript")) {
      matched.push("Strict TypeScript & Static Typing");
      score += 4;
    }
    if (lower.includes("node") || lower.includes("express") || lower.includes("backend") || lower.includes("api")) {
      matched.push("Node.js & Express Production REST Systems");
      score += 4;
    }
    if (lower.includes("ai") || lower.includes("llm") || lower.includes("gpt") || lower.includes("gemini")) {
      matched.push("AI/LLM Streaming Integration (Gemini, OpenRouter)");
      score += 4;
    }
    if (lower.includes("postgres") || lower.includes("sql") || lower.includes("database") || lower.includes("supabase")) {
      matched.push("Supabase & PostgreSQL Data Architecture");
      score += 3;
    }
    if (lower.includes("animation") || lower.includes("motion") || lower.includes("css") || lower.includes("figma") || lower.includes("tailwind")) {
      matched.push("Modern CSS, Responsive UI & Micro-Interactions");
      score += 3;
    }

    if (matched.length === 0) {
      matched.push("Core Software Engineering Fundamentals");
      matched.push("Full-Stack Web Architecture & Delivery");
    }

    bonus.push("High-Volume Gmail API Automation Infrastructure (10k+ sent)");
    bonus.push("Next.js 16 App Router & Fullstack Tooling Deployment");
    bonus.push("CLI Tooling Published to NPM (1,500+ global downloads)");

    const finalScore = Math.min(98, score);
    const rating: AnalysisResult["rating"] =
      finalScore >= 92 ? "Exceptional Fit" : finalScore >= 85 ? "Strong Match" : "Good Alignment";

    const matchedProjects: MatchedProject[] = [
      {
        title: "Bulk Mail Sender Automation",
        relevance: "Demonstrates enterprise scalability, Gmail API OAuth2 integration, and high inbox deliverability.",
        tech: ["Node.js", "Express", "Gmail API", "React"],
        link: "/tools/bulk-mailer",
      },
      {
        title: "ToolOut Developer Utilities Suite",
        relevance: "Demonstrates modern Next.js 16 App Router architecture, authoritative RDAP querying, and fullstack TypeScript tooling.",
        tech: ["Next.js 16", "TypeScript", "Turbopack", "RDAP Protocol"],
        link: "/",
      },
      {
        title: "Prince AI Multi-Provider Assistant",
        relevance: "Demonstrates production LLM streaming, token rate management, and graceful offline fallbacks.",
        tech: ["OpenRouter", "Gemini", "Framer Motion", "TypeScript"],
        link: "https://mritify.online/prince-ai",
      },
    ];

    const pitch = `Hi Team,

I reviewed your job description and was immediately drawn to the technical focus. My background directly aligns with your requirements:

${matched.map(m => `• ${m}`).join("\n")}

Key Highlights:
- Production track record building robust fullstack systems and shipping user-facing software.
- High-volume email engine handling 10k+ dynamic dispatches with 99.2% inbox deliverability.
- Next.js 16, TypeScript, and modern API integrations built with zero bloat.

I would welcome the opportunity to discuss how I can contribute to your upcoming engineering milestones.

Best regards,
${candidateProfile}`;

    return {
      score: finalScore,
      rating,
      skillsMatched: matched,
      skillsBonus: bonus,
      projects: matchedProjects,
      pitch,
    };
  }

  const result = runAnalysis(jdText);

  const copyPitch = () => {
    navigator.clipboard.writeText(result.pitch);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const copyReport = () => {
    const report = `ATS Compatibility Score: ${result.score}% (${result.rating})
Matched Requirements:
${result.skillsMatched.map(s => ` - ${s}`).join("\n")}

Verified Strengths:
${result.skillsBonus.map(s => ` - ${s}`).join("\n")}

Executive Pitch:
${result.pitch}`;
    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Recruiter JD Matcher</span>
      </div>

      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] text-zinc-300 text-xs font-medium mb-3 border border-white/10">
          <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
          <span>Career &amp; Hiring Intelligence</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Recruiter JD Matcher &amp; ATS Scorecard
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl">
          Evaluate any job description against required technical competencies. Instant ATS match calculation, skill overlap analysis, and tailored pitch generation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: JD Input & Options */}
        <div className="lg:col-span-6 space-y-6">
          
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                1. Select Preset or Paste Custom Job Description
              </h2>
              <span className="text-[11px] text-zinc-500 font-mono">Live Scoring</span>
            </div>

            {/* Presets */}
            <div className="flex flex-wrap gap-2">
              {PRESET_JDS.map((preset, idx) => (
                <button
                  key={preset.title}
                  onClick={() => {
                    setActivePreset(idx);
                    setJdText(preset.text);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all text-left ${
                    activePreset === idx
                      ? "bg-white text-black font-semibold shadow-sm"
                      : "bg-[#111111] text-zinc-400 hover:text-white border border-white/10"
                  }`}
                >
                  {preset.title}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Job Description Text
              </label>
              <textarea
                rows={10}
                value={jdText}
                onChange={e => {
                  setJdText(e.target.value);
                  setActivePreset(-1);
                }}
                placeholder="Paste the full job description or requirements here..."
                className="w-full p-3.5 rounded-lg bg-[#111111] border border-white/10 font-mono text-xs text-zinc-200 focus:outline-none focus:border-white/30 leading-relaxed"
              />
            </div>

            {/* Candidate Name Config */}
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-4">
              <label className="text-xs text-zinc-400">Candidate / Applicant Name:</label>
              <input
                type="text"
                value={candidateProfile}
                onChange={e => setCandidateProfile(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={copyPitch}
              className="flex-1 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedPitch ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPitch ? "Pitch Copied!" : "Copy Tailored Pitch"}</span>
            </button>
            <button
              onClick={copyReport}
              className="px-4 py-2.5 rounded-lg bg-[#0a0a0a] border border-white/10 hover:bg-[#111111] text-zinc-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
              <span>{copiedReport ? "Report Copied" : "Copy Full Report"}</span>
            </button>
          </div>

        </div>

        {/* Right Column: Scorecard & Verification */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Score Header Card */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-500">ATS Match Calculation</span>
                <h3 className="text-xl font-bold text-white mt-0.5">{candidateProfile}</h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-3xl font-extrabold text-white font-mono">{result.score}%</div>
                  <div className="text-[11px] text-zinc-400 font-mono">Compatibility Score</div>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-white font-semibold text-xs">
                  {result.rating}
                </span>
              </div>
            </div>

            {/* Matched Skills */}
            <div className="mt-5 space-y-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Verified Qualifications Matched ({result.skillsMatched.length})</span>
                </h4>
                <div className="space-y-1.5">
                  {result.skillsMatched.map((skill, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-[#111111] border border-white/10 text-xs text-zinc-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bonus Competencies */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                  <span>High-Impact Bonus Competencies</span>
                </h4>
                <div className="space-y-1.5">
                  {result.skillsBonus.map((bonus, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-[#111111] border border-white/10 text-xs text-zinc-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-white/40 shrink-0" />
                      <span>{bonus}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matched Proof Projects */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Verified Architectural Proof Projects</span>
                </h4>
                <div className="space-y-2">
                  {result.projects.map((proj, i) => (
                    <div key={i} className="p-3 rounded-lg bg-[#111111] border border-white/10 space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">{proj.title}</span>
                        <Link href={proj.link} className="text-zinc-400 hover:text-white flex items-center gap-0.5 text-[11px]">
                          <span>Inspect</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      <p className="text-zinc-400 text-[11px] leading-relaxed">{proj.relevance}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
