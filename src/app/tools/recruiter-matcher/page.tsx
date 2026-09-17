"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, CheckCircle2, Copy, Check, Briefcase, Sparkles,
  Zap, Award, RefreshCw, FileText, ChevronRight, Upload,
  AlertCircle, ShieldCheck, Target, TrendingUp, User, Building,
  HelpCircle, ThumbsUp
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import EmptyState from "@/components/EmptyState";

interface AnalysisResult {
  score: number;
  rating: "Exceptional Fit" | "Strong Match" | "Moderate Match" | "Needs Optimization";
  ratingColor: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  bonusStrengths: string[];
  metricsCount: number;
  recommendations: string[];
  pitch: string;
  summary: string;
}

const PRESET_JDS = [
  {
    title: "Senior Full Stack Engineer",
    company: "Stripe",
    text: `We are looking for a Senior Full Stack Engineer to scale our core global payment infrastructure.
Requirements:
- 4+ years of professional experience with React, TypeScript, Node.js, and REST APIs.
- Experience with PostgreSQL, Redis, distributed systems, and microservices architecture.
- Hands-on expertise with cloud platforms (AWS or GCP), Docker, CI/CD pipelines, and automated testing.
- Strong knowledge of web performance, security standards (OWASP), and state management.
- Bonus: Experience integrating AI/LLM models and building high-volume transactional pipelines.`,
  },
  {
    title: "Frontend Tech Lead",
    company: "Figma",
    text: `Seeking a Frontend Tech Lead to drive our next-generation browser workspace design system.
Requirements:
- Deep expertise in React, Next.js, modern JavaScript/TypeScript, and CSS/Tailwind.
- Proven track record leading UI architecture, web performance optimization (Core Web Vitals), and accessibility (WCAG).
- Experience with Canvas/WebGL rendering, state machines, and building fluid 60fps micro-animations.
- Experience mentoring engineers, conducting code reviews, and writing comprehensive unit/e2e tests (Jest, Cypress).`,
  },
  {
    title: "Product Manager (SaaS & AI)",
    company: "OpenAI",
    text: `Looking for an experienced Product Manager to lead user-facing generative AI tools.
Requirements:
- 3+ years in product management driving B2B or consumer SaaS products from conception to launch.
- Strong analytical skills, user research methodologies, A/B testing, and data-driven prioritization (SQL, Amplitude).
- Ability to bridge business goals with complex technical AI/LLM engineering capabilities.
- Exceptional written communication, product specs (PRD) creation, and stakeholder management.`,
  },
  {
    title: "DevOps & Cloud Engineer",
    company: "Datadog",
    text: `Seeking a DevOps / Cloud Infrastructure Engineer to manage high-availability cloud platforms.
Requirements:
- Hands-on experience with Kubernetes, Docker containerization, and Terraform Infrastructure-as-Code (IaC).
- Strong proficiency in AWS or GCP cloud services, Linux administration, and Bash/Python scripting.
- Experience configuring monitoring, logging, and observability tools (Prometheus, Grafana, Datadog).
- Proven ability to manage CI/CD deployment pipelines (GitHub Actions, GitLab) and disaster recovery.`,
  },
];

const SAMPLE_RESUMES = {
  tech: `Sarah Jenkins
Senior Full Stack Engineer | San Francisco, CA | sarah.jenkins@email.com | linkedin.com/in/sarah-jenkins

PROFESSIONAL SUMMARY
Results-driven Full Stack Engineer with 5+ years of experience architecting scalable web applications, RESTful microservices, and modern React/TypeScript frontends. Proven track record reducing load times by 45% and optimizing database throughput.

CORE TECHNICAL SKILLS
- Languages & Frameworks: TypeScript, JavaScript (ES6+), React, Next.js, Node.js, Express, Python, Tailwind CSS
- Databases & Cloud: PostgreSQL, MongoDB, Redis, AWS (S3, EC2, Lambda), Docker, GitHub Actions, CI/CD
- Architecture & Practices: REST APIs, Microservices, System Design, Unit Testing (Jest), Agile, Git

WORK EXPERIENCE
Senior Full Stack Developer | CloudTech Solutions (2022 – Present)
- Architected and deployed a multi-tenant SaaS analytics dashboard using React, TypeScript, and Node.js, serving 150,000+ daily active users.
- Redesigned PostgreSQL query indexing and implemented Redis caching, reducing server response latency by 58%.
- Spearheaded the migration of monolithic endpoints into containerized microservices with Docker and AWS ECS.
- Integrated AI-driven automated reporting using LLM streaming APIs, increasing customer retention by 22%.

Full Stack Software Engineer | Apex Digital Labs (2019 – 2022)
- Developed responsive customer-facing web portals with Next.js and Tailwind CSS, improving mobile conversion by 34%.
- Built secure RESTful APIs with Node.js and Express, implementing JWT authentication and rate limiting.
- Automated testing workflows with Jest and GitHub Actions, achieving 92% code coverage across repositories.

EDUCATION & CERTIFICATIONS
- B.S. in Computer Science | University of California, Berkeley (2019)
- AWS Certified Solutions Architect – Associate`,

  product: `David Patel
Senior Product Manager | New York, NY | david.patel@email.com | linkedin.com/in/davidpatel

PROFESSIONAL SUMMARY
Customer-obsessed Product Manager with 5+ years of experience taking B2B SaaS and AI products from 0 to 1. Champion of data-informed product discovery, customer journey mapping, and cross-functional agile leadership.

SKILLS & METHODOLOGIES
- Product Strategy: Product Roadmap, PRDs, User Story Mapping, OKRs, Market Research, Feature Prioritization
- Analytics & Tech: SQL, Amplitude, Mixpanel, Google Analytics, A/B Testing, Figma, Jira, REST APIs, Python basics

WORK EXPERIENCE
Senior Product Manager | Veloce SaaS (2022 – Present)
- Led end-to-end product lifecycle for enterprise workflow automation suite, generating $2.4M ARR in year one.
- Conducted 80+ customer discovery interviews to identify critical retention drop-offs, resulting in a 28% decrease in churn.
- Partnered with engineering leads to launch self-serve onboarding, improving trial-to-paid conversion from 4.2% to 8.7%.

Product Manager | Horizon Tech (2019 – 2022)
- Managed core product backlog across 2 engineering teams using Scrum and Kanban.
- Spearheaded 14 A/B experiments optimizing pricing page conversion, lifting total checkout volume by 19%.

EDUCATION
- B.A. in Economics & Business Administration | New York University (2019)`
};

// Skill keywords database for intelligent comparison
const SKILL_DATABASE = [
  // Languages & Core
  "react", "typescript", "javascript", "node.js", "node", "python", "java", "golang", "c++", "c#", "rust", "php", "ruby",
  "html", "css", "tailwind", "sass", "sql", "nosql", "graphql", "next.js", "vue", "angular", "express", "django", "flask",
  "fastapi", "spring boot", ".net", "react native", "flutter", "swift", "kotlin",
  // Cloud, DevOps & Databases
  "aws", "gcp", "azure", "docker", "kubernetes", "k8s", "terraform", "ci/cd", "github actions", "gitlab", "jenkins",
  "linux", "bash", "postgresql", "postgres", "mongodb", "redis", "mysql", "dynamodb", "elasticsearch", "supabase", "firebase",
  "microservices", "rest api", "rest", "grpc", "distributed systems", "kafka", "rabbitmq", "prometheus", "grafana",
  // Architecture, QA & Security
  "system design", "owasp", "oauth", "jwt", "testing", "jest", "cypress", "playwright", "unit testing", "e2e", "agile", "scrum",
  "git", "web performance", "core web vitals", "accessibility", "wcag",
  // Product & Data
  "product management", "prd", "roadmap", "a/b testing", "amplitude", "mixpanel", "user research", "analytics", "okrs",
  "figma", "wireframing", "machine learning", "ai", "llm", "data analysis", "data science", "nlp", "pandas", "pytorch", "tensorflow"
];

export default function RecruiterMatcherPage() {
  // Target Job State
  const [activePreset, setActivePreset] = useState(0);
  const [targetCompany, setTargetCompany] = useState(PRESET_JDS[0].company);
  const [targetRole, setTargetRole] = useState(PRESET_JDS[0].title);
  const [jdText, setJdText] = useState(PRESET_JDS[0].text);

  // Candidate State
  const [candidateName, setCandidateName] = useState("Sarah Jenkins");
  const [resumeText, setResumeText] = useState(SAMPLE_RESUMES.tech);
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse Resume File (PDF, DOCX, TXT) client-side with zero server uploads
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtractingFile(true);
    try {
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith(".txt")) {
        const text = await file.text();
        setResumeText(text);
        inferCandidateName(text);
      } else if (fileName.endsWith(".docx")) {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setResumeText(result.value);
        inferCandidateName(result.value);
      } else if (fileName.endsWith(".pdf")) {
        // Dynamic load pdfjs-dist
        const pdfjs = await import("pdfjs-dist");
        // Use unpkg worker
        if (!pdfjs.GlobalWorkerOptions.workerSrc) {
          pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
        }
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
        const doc = await loadingTask.promise;
        let fullText = "";

        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item: any) => item.str || "");
          fullText += strings.join(" ") + "\n";
        }

        if (fullText.trim()) {
          setResumeText(fullText);
          inferCandidateName(fullText);
        } else {
          alert("Could not extract selectable text from this PDF (it may be a scanned image). You can paste text directly.");
        }
      } else {
        alert("Please upload a .pdf, .docx, or .txt file.");
      }
    } catch (err) {
      console.error("Resume file extraction error:", err);
      alert("Error reading file. You can copy and paste your resume text directly into the box.");
    } finally {
      setIsExtractingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Attempt to guess candidate name from the top line of resume
  const inferCandidateName = (text: string) => {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length > 0) {
      const firstLine = lines[0];
      // If first line is a reasonable name length (< 35 chars, letters/spaces)
      if (firstLine.length < 35 && /^[a-zA-Z\s\.\-]+$/.test(firstLine)) {
        setCandidateName(firstLine);
      }
    }
  };

  // Algorithmic ATS Compatibility Engine
  const analysis: AnalysisResult = useMemo(() => {
    const jdLower = jdText.toLowerCase();
    const resumeLower = resumeText.toLowerCase();

    // 1. Identify skills demanded in JD
    const jdDemandedSkills: string[] = [];
    SKILL_DATABASE.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(jdLower)) {
        jdDemandedSkills.push(skill);
      }
    });

    // 2. Cross-reference with Resume
    const matched: string[] = [];
    const missing: string[] = [];

    jdDemandedSkills.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(resumeLower)) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    // 3. Find candidate bonus strengths not strictly demanded
    const bonus: string[] = [];
    SKILL_DATABASE.forEach(skill => {
      if (!jdDemandedSkills.includes(skill)) {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(resumeLower) && bonus.length < 5) {
          bonus.push(skill);
        }
      }
    });

    // 4. Quantified Metrics Detection (numbers, %, $)
    const metricsMatches = resumeText.match(/(\d+%\b|\$\d+|\b\d+\+\s*users|\b\d+\s*years|\b\d+x\b)/gi) || [];
    const metricsCount = metricsMatches.length;

    // 5. Calculate Score
    let calculatedScore = 50; // base floor
    if (jdDemandedSkills.length > 0) {
      const matchRatio = matched.length / jdDemandedSkills.length;
      calculatedScore = Math.round(matchRatio * 75);
    } else {
      calculatedScore = 70;
    }

    // Add bonus for quantified metrics
    if (metricsCount >= 4) calculatedScore += 15;
    else if (metricsCount >= 2) calculatedScore += 8;

    // Add bonus for clear formatting length
    if (resumeText.length > 500 && resumeText.length < 5000) calculatedScore += 10;

    // Clamp score
    const finalScore = Math.min(98, Math.max(25, calculatedScore));

    // Rating
    let rating: AnalysisResult["rating"] = "Needs Optimization";
    let ratingColor = "text-rose-400 bg-rose-500/10 border-rose-500/20";
    if (finalScore >= 88) {
      rating = "Exceptional Fit";
      ratingColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    } else if (finalScore >= 75) {
      rating = "Strong Match";
      ratingColor = "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
    } else if (finalScore >= 60) {
      rating = "Moderate Match";
      ratingColor = "text-amber-400 bg-amber-500/10 border-amber-500/20";
    }

    // Recommendations
    const recs: string[] = [];
    if (missing.length > 0) {
      recs.push(`Incorporate high-priority missing keywords: ${missing.slice(0, 4).map(m => `"${m}"`).join(", ")} into your Experience bullets or Skills section.`);
    }
    if (metricsCount < 3) {
      recs.push("Quantify your achievements: Add specific measurable impact (e.g. 'increased throughput by 35%', 'reduced costs by $12k').");
    }
    if (!resumeLower.includes("summary") && !resumeLower.includes("profile")) {
      recs.push("Add a targeted 3-sentence Professional Summary at the top mentioning your key expertise.");
    }
    recs.push(`Tailor your latest job title to closely resemble "${targetRole}" if your actual responsibilities aligned.`);

    // Pitch
    const topSkills = matched.slice(0, 4).map(s => s.toUpperCase()).join(", ");
    const pitch = `Hi Hiring Team at ${targetCompany || "your company"},

I noticed your opening for the ${targetRole || "position"} and wanted to reach out. Having worked extensively with ${topSkills || "modern fullstack systems"}, my technical experience closely mirrors the challenges described in your job description.

A few relevant highlights from my background:
• Direct hands-on experience in ${matched.slice(0, 3).join(", ") || "core domain technologies"}.
• Demonstrated impact delivering measurable results and scaling reliable software.
• Enthusiastic about ${targetCompany}'s mission and engineering standards.

I've attached my resume and would welcome the chance to connect for 10 minutes to discuss how I can contribute to your upcoming roadmap.

Best regards,
${candidateName}`;

    const summary = `${candidateName} matches ${matched.length} out of ${jdDemandedSkills.length} core technical requirements for ${targetRole} at ${targetCompany}.`;

    return {
      score: finalScore,
      rating,
      ratingColor,
      matchedKeywords: matched,
      missingKeywords: missing,
      bonusStrengths: bonus,
      metricsCount,
      recommendations: recs,
      pitch,
      summary
    };
  }, [jdText, resumeText, candidateName, targetCompany, targetRole]);

  const copyPitch = () => {
    navigator.clipboard.writeText(analysis.pitch);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2500);
  };

  const copyReport = () => {
    const report = `======================================================
TOOLOUT ATS RESUME & JOB DESCRIPTION MATCH REPORT
======================================================
Candidate: ${candidateName}
Target Role: ${targetRole}
Target Company: ${targetCompany}
Overall Compatibility Score: ${analysis.score}% (${analysis.rating})

MATCHED KEYWORDS (${analysis.matchedKeywords.length}):
${analysis.matchedKeywords.map(k => `✓ ${k}`).join("\n")}

MISSING KEYWORDS (${analysis.missingKeywords.length}):
${analysis.missingKeywords.map(k => `⚠ ${k}`).join("\n")}

KEY RECOMMENDATIONS:
${analysis.recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n")}

ELEVATOR OUTREACH PITCH:
${analysis.pitch}
======================================================`;
    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  return (
    <div className="tool-screen">
      
      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-zinc-200">Universal ATS &amp; JD Matcher</span>
      </div>

      {/* Header Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 text-amber-400 text-xs font-medium mb-3 border border-amber-500/20">
            <Target className="w-3.5 h-3.5" />
            <span>Universal Recruiter &amp; ATS Compatibility Analyzer</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
            Job Description &amp; Resume ATS Matcher
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm max-w-2xl">
            Compare any candidate resume against any job description in real-time. Uncover missing keywords, calculate exact ATS compatibility, and generate custom recruiter pitches.
          </p>
        </div>

        {/* Quick Sample Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-500 font-mono">Load Sample:</span>
          <button
            onClick={() => {
              setResumeText(SAMPLE_RESUMES.tech);
              setCandidateName("Sarah Jenkins");
              setTargetRole(PRESET_JDS[0].title);
              setTargetCompany(PRESET_JDS[0].company);
              setJdText(PRESET_JDS[0].text);
              setActivePreset(0);
            }}
            className="px-2.5 py-1 text-xs rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 transition-colors"
          >
            Engineering Resume
          </button>
          <button
            onClick={() => {
              setResumeText(SAMPLE_RESUMES.product);
              setCandidateName("David Patel");
              setTargetRole(PRESET_JDS[2].title);
              setTargetCompany(PRESET_JDS[2].company);
              setJdText(PRESET_JDS[2].text);
              setActivePreset(2);
            }}
            className="px-2.5 py-1 text-xs rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 transition-colors"
          >
            Product Resume
          </button>
          <button
            onClick={() => {
              setResumeText("");
              setCandidateName("");
              setJdText("");
            }}
            className="px-2.5 py-1 text-xs rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: TWO INPUTS (JOB DESCRIPTION & RESUME)                        */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Card 1: Candidate Resume Input (Any Candidate!) */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs">1</span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                  Your Resume (Any Candidate)
                </h2>
              </div>

              {/* Upload Resume File Button */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isExtractingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium border border-white/15 transition-colors"
                >
                  {isExtractingFile ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 text-cyan-400" />}
                  <span>{isExtractingFile ? "Reading..." : "Upload PDF/DOCX"}</span>
                </button>
              </div>
            </div>

            {/* Candidate Name field */}
            <div className="flex items-center gap-3">
              <label className="text-xs text-zinc-400 shrink-0 font-medium flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Name:
              </label>
              <input
                type="text"
                value={candidateName}
                onChange={e => setCandidateName(e.target.value)}
                placeholder="Candidate Full Name (e.g. Sarah Jenkins)"
                className="flex-1 px-3 py-1.5 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            {/* Resume Text Area */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-zinc-400 font-medium">Resume Content / Work History</label>
                <span className="text-[11px] font-mono text-zinc-500">
                  {resumeText ? `${resumeText.split(/\s+/).filter(Boolean).length} words` : "Empty"}
                </span>
              </div>
              <textarea
                rows={9}
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                placeholder="Paste your full resume text here or upload a .pdf / .docx file above..."
                className="w-full p-3.5 rounded-xl bg-[#111111] border border-white/10 font-mono text-xs text-zinc-200 focus:outline-none focus:border-cyan-500/40 leading-relaxed"
              />
            </div>
          </div>

          {/* Card 2: Target Job Description Input (Any JD!) */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">2</span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                  Target Job Description (Any Role)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">Industry Presets:</span>
            </div>

            {/* Presets Row */}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_JDS.map((preset, idx) => (
                <button
                  key={preset.title}
                  onClick={() => {
                    setActivePreset(idx);
                    setTargetRole(preset.title);
                    setTargetCompany(preset.company);
                    setJdText(preset.text);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    activePreset === idx
                      ? "bg-white text-black font-semibold shadow-sm"
                      : "bg-[#111111] text-zinc-400 hover:text-white border border-white/10"
                  }`}
                >
                  {preset.title.split(" ")[0]} ({preset.company})
                </button>
              ))}
            </div>

            {/* Role & Company Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Target Position / Title:</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Target Company:</label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={e => setTargetCompany(e.target.value)}
                  placeholder="e.g. Stripe, Google, Airbnb"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
            </div>

            {/* JD Text Area */}
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Job Description Requirements Text:</label>
              <textarea
                rows={8}
                value={jdText}
                onChange={e => {
                  setJdText(e.target.value);
                  setActivePreset(-1);
                }}
                placeholder="Paste the full job requirements or posting here..."
                className="w-full p-3.5 rounded-xl bg-[#111111] border border-white/10 font-mono text-xs text-zinc-200 focus:outline-none focus:border-amber-500/40 leading-relaxed"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={copyPitch}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all active:scale-[0.99]"
            >
              {copiedPitch ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedPitch ? "Pitch Copied to Clipboard!" : "Copy Tailored Recruiter Pitch"}</span>
            </button>
            <button
              onClick={copyReport}
              className="px-5 py-3 rounded-xl bg-[#0a0a0a] border border-white/15 hover:bg-white/5 text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              {copiedReport ? <Check className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              <span>{copiedReport ? "Report Copied" : "Copy Full Report"}</span>
            </button>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: LIVE ATS COMPATIBILITY REPORT & BREAKDOWN                  */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 space-y-6">
          {!resumeText.trim() && !jdText.trim() ? (
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 min-h-[420px] flex items-center justify-center">
              <EmptyState
                icon={<Target className="w-6 h-6 text-sky-400" />}
                badge="ATS Match Engine"
                title="Match Scorecard Waiting for Input"
                description="Paste your resume and target job requirements on the left (or pick an industry preset) to compute keyword matching, gap analysis, and tailored outreach pitch."
                actionLabel="Load Tech Sample Resume"
                onAction={() => {
                  setResumeText(SAMPLE_RESUMES.tech);
                  setCandidateName("Sarah Jenkins");
                }}
              />
            </div>
          ) : (
            /* Main Scorecard Card */
            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
            
            {/* Top Score Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Live ATS Match Score</span>
                <h3 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
                  <span>{candidateName || "Candidate"}</span>
                  <span className="text-xs font-normal text-zinc-400">→ {targetCompany}</span>
                </h3>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-4xl font-black text-white font-mono tracking-tight">
                    {analysis.score}%
                  </div>
                  <div className="text-[10px] text-zinc-400 font-mono uppercase">Compatibility</div>
                </div>
                <span className={`px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-wider ${analysis.ratingColor}`}>
                  {analysis.rating}
                </span>
              </div>
            </div>

            {/* Metrics Breakdown Bar */}
            <div className="grid grid-cols-3 gap-2 py-4 border-b border-white/[0.08] text-center">
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-base font-bold text-emerald-400 font-mono">{analysis.matchedKeywords.length}</div>
                <div className="text-[10px] text-zinc-400 uppercase">Keywords Matched</div>
              </div>
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-base font-bold text-amber-400 font-mono">{analysis.missingKeywords.length}</div>
                <div className="text-[10px] text-zinc-400 uppercase">Missing Skills</div>
              </div>
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="text-base font-bold text-cyan-400 font-mono">{analysis.metricsCount}</div>
                <div className="text-[10px] text-zinc-400 uppercase">Quantified Metrics</div>
              </div>
            </div>

            {/* Matched Keywords vs Missing Keywords */}
            <div className="space-y-4 pt-4">
              
              {/* Matched Keywords */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Matched Keywords in Resume ({analysis.matchedKeywords.length})</span>
                </h4>
                {analysis.matchedKeywords.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matchedKeywords.map((k) => (
                      <span
                        key={k}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-mono font-medium"
                      >
                        ✓ {k}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 italic">No direct keyword overlap found. Consider customizing your resume.</p>
                )}
              </div>

              {/* Missing Keywords (Crucial for ATS Pass!) */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Missing Keywords Demanded by Recruiter ({analysis.missingKeywords.length})</span>
                </h4>
                {analysis.missingKeywords.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingKeywords.map((k) => (
                      <span
                        key={k}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono font-medium"
                      >
                        + Add "{k}"
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-400 flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" /> Excellent! No major required skills are missing.
                  </p>
                )}
              </div>

              {/* Actionable Recommendations */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                  <span>How to Increase Your Score for this Role:</span>
                </h4>
                <div className="space-y-1.5">
                  {analysis.recommendations.map((rec, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-[#111111] border border-white/10 text-xs text-zinc-300 flex items-start gap-2 leading-relaxed">
                      <span className="w-4 h-4 rounded-full bg-white/10 text-zinc-300 flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tailored Outreach Pitch Preview */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Generated Recruiter Pitch</span>
                  </h4>
                  <button
                    onClick={copyPitch}
                    className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedPitch ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPitch ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-[#0e0e0e] border border-white/10 text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                  {analysis.pitch}
                </pre>
              </div>

            </div>

          </div>
          )}

          {/* Cross-Link to ATS Friendly Resume Builder */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-transparent border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold mb-1">
                NEW COMPANION TOOL
              </div>
              <h4 className="text-sm font-bold text-white">Need an ATS-Compliant Resume?</h4>
              <p className="text-xs text-zinc-400">
                Use our ATS Resume Builder to generate a clean, Ivy-League certified resume that parses with 99% accuracy.
              </p>
            </div>
            <Link
              href="/tools/resume-builder"
              className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors shadow-md"
            >
              <span>Build Resume</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

        </div>

      </div>

      {/* AdSense Placement */}
      <AdSlot format="horizontal" />

    </div>
  );
}
