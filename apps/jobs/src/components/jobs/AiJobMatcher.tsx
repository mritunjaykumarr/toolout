"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Loader2 } from "lucide-react";

interface AiJobMatcherProps {
  jobTitle: string;
  jobSkills: string[];
  jobDescription: string;
}

interface MatchResult {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  summary: string;
  recommendations: string[];
  disclaimer: string;
}

export function AiJobMatcher({ jobTitle, jobSkills, jobDescription }: AiJobMatcherProps) {
  const [candidateSkillsInput, setCandidateSkillsInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [expanded, setExpanded] = useState(false);

  async function handleAnalyze() {
    if (!candidateSkillsInput.trim()) return;

    setLoading(true);
    try {
      const skillsArray = candidateSkillsInput
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateSkills: skillsArray,
          jobTitle,
          jobSkills,
          jobDescription: jobDescription.slice(0, 1500),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setExpanded(true);
      }
    } catch (err) {
      console.error("AI Match error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-950/20 via-slate-900/40 to-slate-950/60 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">AI Role Match & Skill Analysis</h3>
            <p className="text-xs text-slate-400">Compare your skills against this vacancy before applying</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-xs font-medium text-slate-300">
          Your Top Skills (comma separated)
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            type="text"
            value={candidateSkillsInput}
            onChange={(e) => setCandidateSkillsInput(e.target.value)}
            placeholder="e.g. React, TypeScript, Node.js, SQL, AWS..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !candidateSkillsInput.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Analyze Match
          </button>
        </div>
      </div>

      {result && (
        <div className="mt-4 space-x-0 rounded-lg border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full font-bold text-base ${
                  result.matchPercentage >= 70
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                    : result.matchPercentage >= 50
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                    : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                }`}
              >
                {result.matchPercentage}%
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">Alignment Score</p>
                <p className="text-xs text-slate-400">{result.summary}</p>
              </div>
            </div>

            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {expanded && (
            <div className="mt-4 border-t border-slate-800/80 pt-3 text-xs space-y-3">
              {result.matchedSkills.length > 0 && (
                <div>
                  <span className="font-medium text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Matched Requirements:
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.matchedSkills.map((skill) => (
                      <span key={skill} className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.missingSkills.length > 0 && (
                <div>
                  <span className="font-medium text-amber-400 flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" /> Skills to Highlight or Learn:
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.missingSkills.map((skill) => (
                      <span key={skill} className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.recommendations.length > 0 && (
                <div className="border-t border-slate-800/60 pt-2 text-slate-300">
                  <p className="font-medium text-slate-200 mb-1">Tailoring Tips:</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-400">
                    {result.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-[11px] text-slate-500 italic mt-2">{result.disclaimer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

