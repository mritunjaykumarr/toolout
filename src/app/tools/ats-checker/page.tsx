"use client";

import React, { useState, useRef, useTransition } from "react";
import Link from "next/link";
import {
  Upload, FileText, CheckCircle2, AlertTriangle, Sparkles, Shield,
  ArrowRight, Copy, Check, RefreshCw, Zap, Award, Target, TrendingUp,
  FileCheck, HelpCircle, ChevronDown, ChevronUp, Search, Eye, AlertCircle,
  Briefcase, Code2, BarChart3, FileType, Plus, CheckCircle, ExternalLink
} from "lucide-react";

interface AtsAuditReport {
  score: number;
  rating: string;
  summary: string;
  breakdown: {
    keywords: {
      score: number;
      found: string[];
      missing: string[];
    };
    impact: {
      score: number;
      feedback: string;
      bulletsNeedingMetrics?: string[];
    };
    actionVerbs: {
      score: number;
      strong: string[];
      weak: string[];
    };
    formatting: {
      score: number;
      feedback: string;
    };
  };
  criticalIssues: string[];
  improvements: string[];
  strengths: string[];
}

const SAMPLE_RESUMES = {
  tech: `Sarah Jenkins
Senior Full Stack Engineer | San Francisco, CA | sarah.jenkins@email.com | (555) 234-5678 | linkedin.com/in/sarah-jenkins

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
Senior Product Manager | New York, NY | david.patel@email.com | (555) 876-5432 | linkedin.com/in/davidpatel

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

const SAMPLE_JDS = [
  {
    role: "Senior Full Stack Engineer",
    text: `We are looking for a Senior Full Stack Engineer with deep experience in React, Next.js, TypeScript, and Node.js.
Requirements:
- 4+ years building production web applications and distributed systems.
- Strong knowledge of PostgreSQL, Redis caching, and Docker containerization.
- Hands-on experience with AWS Cloud infrastructure and automated CI/CD pipelines.
- Proven experience delivering measurable performance optimizations and high-concurrency systems.`
  },
  {
    role: "Lead DevOps / Platform Engineer",
    text: `Seeking a DevOps Engineer to manage high-availability Kubernetes clusters and Terraform infrastructure.
Requirements:
- Production expertise with Kubernetes, Docker, Helm, and Terraform IaC.
- Hands-on proficiency in AWS/GCP, Prometheus, Grafana, and CI/CD pipelines.
- Strong scripting in Bash and Python for infrastructure automation.`
  },
  {
    role: "Senior Product Manager",
    text: `Seeking a data-driven Senior Product Manager for our core B2B SaaS platform.
Requirements:
- 4+ years of product management experience managing agile roadmaps and PRDs.
- Proven success conducting user research and running A/B testing campaigns.
- Proficiency in SQL, Amplitude, Mixpanel, and data-informed decision making.`
  }
];

export default function AtsCheckerPage() {
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Target Job Description State
  const [showJdInput, setShowJdInput] = useState(false);
  const [targetJobDescription, setTargetJobDescription] = useState("");

  // Scan & Report State
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<AtsAuditReport | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "keywords" | "impact" | "critical">("overview");
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);


  // Client-side file upload (PDF, DOCX, TXT)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setExtractError("");
    setResumeText("");
    setReport(null);
    setFileName(file.name);
    setFileSize(file.size);

    try {
      const name = file.name.toLowerCase();

      if (name.endsWith(".txt")) {
        const text = await file.text();
        setResumeText(text);
      } else if (name.endsWith(".docx")) {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        if (result.value.trim()) {
          setResumeText(result.value);
        } else {
          setExtractError("The DOCX appears empty or formatted without standard text.");
        }
      } else if (name.endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist");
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
        } else {
          setExtractError("Could not extract selectable text from this PDF. It may be a scanned image. Try copy-pasting your text directly.");
        }
      } else {
        setExtractError("Please upload a .pdf, .docx, or .txt file.");
      }
    } catch (err: any) {
      console.error("File extraction error:", err);
      setExtractError("Error reading file locally. You can switch to the 'Paste Text' tab to paste directly.");
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLoadSample = (key: "tech" | "product") => {
    setResumeText(SAMPLE_RESUMES[key]);
    setFileName(key === "tech" ? "Sample_Software_Engineer_Resume.txt" : "Sample_Product_Manager_Resume.txt");
    setFileSize(1024 * 3);
    setExtractError("");
  };

  const handleResetResume = () => {
    setResumeText("");
    setFileName("");
    setFileSize(null);
    setReport(null);
    setExtractError("");
  };

  // Run ATS Scan
  const handleRunScan = async () => {
    if (!resumeText.trim()) {
      alert("Please upload a resume file or paste your resume text first.");
      return;
    }

    setIsScanning(true);
    setScanStep(1);

    const stepInterval = setInterval(() => {
      setScanStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 1200);

    try {
      const response = await fetch("/api/ai-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ats_check",
          payload: {
            resumeText: resumeText.trim(),
            targetJobDescription: targetJobDescription.trim() || undefined,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to scan resume");

      const data = await response.json();
      if (data.result && typeof data.result.score === "number") {
        setReport(data.result);
        // Scroll smoothly to results
        setTimeout(() => {
          document.getElementById("audit-report")?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      } else {
        throw new Error("Invalid report response format");
      }
    } catch (err) {
      console.error("ATS Scan failed:", err);
      alert("Scan failed to complete. Please try again.");
    } finally {
      clearInterval(stepInterval);
      setIsScanning(false);
    }
  };

  const handleCopyReport = () => {
    if (!report) return;
    const text = `ToolOut ATS Resume Audit Report
Overall ATS Score: ${report.score}/100 (${report.rating})

Summary:
${report.summary}

Scores:
- Keywords & Hard Skills: ${report.breakdown.keywords.score}%
- Quantifiable Impact (Google XYZ): ${report.breakdown.impact.score}%
- Action Verbs: ${report.breakdown.actionVerbs.score}%
- ATS Formatting: ${report.breakdown.formatting.score}%

Missing Keywords:
${report.breakdown.keywords.missing.join(", ")}

Critical Issues:
${report.criticalIssues.join("\n")}

Key Recommendations:
${report.improvements.join("\n")}`;

    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleCopySingleKeyword = (kw: string) => {
    navigator.clipboard.writeText(kw);
    setCopiedKeyword(kw);
    setTimeout(() => setCopiedKeyword(null), 1500);
  };

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const analyzedWords = wordCount;
  const analyzedResults = report ? [{ pageIndex: 0, aiLikelihood: report.score }] : [];
  const charCount = resumeText.length;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-200">
      {/* Background Accent Gradients */}
      <div className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-card)]/50 pb-12 pt-8 sm:pb-16 sm:pt-12">
        <div className="pointer-events-none absolute -top-30 left-1/2 -z-10 h-[380px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[100px] dark:bg-emerald-500/15" />
        
        <div className="safe-container max-w-5xl">
          {/* Breadcrumb & Privacy Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
              <Link href="/" className="hover:text-[var(--color-text)] transition-colors">Home</Link>
              <span>/</span>
              <Link href="/tools/resume-builder" className="hover:text-[var(--color-text)] transition-colors">Resume Tools</Link>
              <span>/</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">ATS Checker & Scanner</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-300">
              <Shield className="h-3.5 w-3.5 text-emerald-500" />
              Local file extraction; online analysis
            </div>
          </div>

          {/* Hero Heading */}
          <div className="mt-6 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Resume structure and keyword review</span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl text-[var(--color-text)]">
              Free AI ATS Resume Checker & Scanner
            </h1>
            <p className="mt-1.5 text-base sm:text-lg leading-relaxed text-[var(--color-text-muted)]">
              Review your PDF, DOCX or text resume for structure, keywords and clear descriptions of your work. The score is a writing aid, not an employer ATS result or a guarantee of interviews.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-3">
              <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">PDF / DOCX</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Supported Resume Files</div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-3">
              <div className="text-xl sm:text-2xl font-bold text-sky-600 dark:text-sky-400">Online</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Server-Based Analysis</div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-3">
              <div className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400">Google XYZ</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Impact Metric Auditor</div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-3">
              <div className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">100% Free</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Zero Signup, No Watermark</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Container */}
      <main className="safe-container max-w-5xl py-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Upload / Paste Resume Input */}
          <div className="lg:col-span-8 space-y-6">
            {/* Input Method Tabs */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold text-[var(--color-text)]">1. Provide Your Resume</span>
                </div>
                <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-1 text-xs font-medium">
                  <button
                    onClick={() => setInputMode("upload")}
                    className={`rounded-md px-3 py-1.5 transition-all ${
                      inputMode === "upload"
                        ? "bg-[var(--color-card)] text-[var(--color-text)] shadow-xs font-semibold"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    onClick={() => setInputMode("paste")}
                    className={`rounded-md px-3 py-1.5 transition-all ${
                      inputMode === "paste"
                        ? "bg-[var(--color-card)] text-[var(--color-text)] shadow-xs font-semibold"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    }`}
                  >
                    Paste Text
                  </button>
                </div>
              </div>

              {/* Upload File Zone */}
              {inputMode === "upload" && (
                <div className="mt-5 space-y-4">
                  {!resumeText ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/60 px-6 py-6 text-center transition-all hover:border-emerald-500/60 hover:bg-emerald-500/5"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                        {isExtracting ? (
                          <RefreshCw className="h-6 w-6 animate-spin" />
                        ) : (
                          <Upload className="h-6 w-6" />
                        )}
                      </div>
                      <div className="mt-1.5">
                        <span className="text-xs font-medium text-[var(--color-text)]">
                          {isExtracting ? "Extracting text locally in browser..." : "Click to upload or drag and drop"}
                        </span>
                        <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                          Supports PDF, DOCX, or TXT (Max 15MB)
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Uploaded File Pill & Preview */
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <FileCheck className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate text-[var(--color-text)]">
                              {fileName || "Extracted Resume Document"}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                              <span>{wordCount} words</span>
                              <span>•</span>
                              <span>{charCount} characters</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={handleResetResume}
                          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-muted)] hover:text-rose-500 hover:border-rose-300 transition-colors"
                        >
                          Change File
                        </button>
                      </div>
                      {/* Text Excerpt */}
                      <div className="mt-1.5 max-h-36 overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs font-mono leading-relaxed text-[var(--color-text-muted)]">
                        {resumeText.slice(0, 450)}...
                      </div>
                    </div>
                  )}

                  {extractError && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{extractError}</span>
                    </div>
                  )}

                  {/* Sample Resumes Fast Selector */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                    <span className="text-[var(--color-text-muted)]">Don't have a file ready?</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLoadSample("tech")}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-[var(--color-text)] hover:border-emerald-500 transition-colors font-medium"
                      >
                        Try Software Engineer Sample
                      </button>
                      <button
                        onClick={() => handleLoadSample("product")}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-[var(--color-text)] hover:border-emerald-500 transition-colors font-medium"
                      >
                        Try Product Manager Sample
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Paste Text Zone */}
              {inputMode === "paste" && (
                <div className="mt-5 space-y-3">
                  <textarea
                    rows={12}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your full resume text here (Contact details, Summary, Skills, Work Experience, Education)..."
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs sm:text-sm font-mono leading-relaxed text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:border-emerald-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                  <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                    <span>{wordCount} words detected</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLoadSample("tech")}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Load Tech Sample
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => handleLoadSample("product")}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Load Product Sample
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Target Job Description Section */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm">
              <div
                onClick={() => setShowJdInput(!showJdInput)}
                className="flex cursor-pointer items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                  <div>
                    <span className="font-semibold text-[var(--color-text)]">2. Compare With Job Description</span>
                    <span className="ml-2 rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                      Optional
                    </span>
                  </div>
                </div>
                <button className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
                  {showJdInput ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </button>
              </div>

              {showJdInput && (
                <div className="mt-4 space-y-3 pt-3 border-t border-[var(--color-border)]">
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Paste the target job posting to compute your exact Keyword Match % and uncover must-have skills requested by the hiring team:
                  </p>
                  <textarea
                    rows={6}
                    value={targetJobDescription}
                    onChange={(e) => setTargetJobDescription(e.target.value)}
                    placeholder="Paste full job description requirements (e.g. from LinkedIn, Indeed, Greenhouse, or Workday)..."
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs sm:text-sm leading-relaxed text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:border-sky-500 focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                  />
                  {/* Preset JDs */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-[var(--color-text-muted)]">Quick presets:</span>
                    {SAMPLE_JDS.map((jd, idx) => (
                      <button
                        key={idx}
                        onClick={() => setTargetJobDescription(jd.text)}
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-0.5 text-[11px] text-[var(--color-text)] hover:border-sky-500 transition-colors"
                      >
                        {jd.role}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs leading-6 text-[var(--color-text-muted)]">Running a scan sends your resume text and job description to ToolOut&apos;s server and may send them to an AI provider. Remove sensitive details first. <Link href="/privacy" className="underline">Privacy details</Link>.</p>
            {/* Run ATS Scan Action Button */}
            <div>
              <button
                onClick={handleRunScan}
                disabled={isScanning || isExtracting || !resumeText.trim()}
                className="group relative flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 py-3.5 px-6 font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base"
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    <span>
                      {scanStep === 1 && "Parsing resume structure & sections..."}
                      {scanStep === 2 && "Reviewing extracted resume text..."}
                      {scanStep === 3 && "Evaluating Google XYZ impact metrics..."}
                      {scanStep >= 4 && "Finalizing comprehensive ATS score report..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 text-emerald-200" />
                    <span>Run Free ATS Deep Scan</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
              <div className="mt-2.5 flex items-center justify-center gap-3 text-xs text-[var(--color-text-muted)]">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Text sent for analysis
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Instant results
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Review before applying
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Scan Explainer or Quick Score Preview */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 sm:p-6 shadow-sm">
              <h3 className="font-semibold text-[var(--color-text)] flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-500" />
                What We Audit in Real Time
              </h3>
              <ul className="mt-4 space-y-3.5 text-xs sm:text-sm text-[var(--color-text-muted)]">
                <li className="flex items-start gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
                    1
                  </div>
                  <div>
                    <span className="font-medium text-[var(--color-text)]">ATS Layout & Parseability:</span>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Checks the extracted text for contact details and resume sections; cannot validate an employer parser.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
                    2
                  </div>
                  <div>
                    <span className="font-medium text-[var(--color-text)]">Keyword Gap Analysis:</span>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Compares text with the supplied job description or general keyword suggestions.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
                    3
                  </div>
                  <div>
                    <span className="font-medium text-[var(--color-text)]">Google XYZ Impact Metrics:</span>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Checks whether your bullets contain quantifiable numbers (%, $, latency, scale) or just task descriptions.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
                    4
                  </div>
                  <div>
                    <span className="font-medium text-[var(--color-text)]">Active Power Verbs:</span>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Flags weak passive verbs (&quot;helped with&quot;, &quot;worked on&quot;) and replaces them with executive verbs.</p>
                  </div>
                </li>
              </ul>

              {/* Cross-Link Card to Harvard Resume Builder */}
              <div className="mt-6 rounded-xl border border-purple-500/30 bg-purple-500/5 p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400">
                  <Sparkles className="h-4 w-4" />
                  Need to Build from Scratch?
                </div>
                <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                  Use our free single-column resume builder with optional AI writing assistance and PDF export.
                </p>
                <Link
                  href="/tools/resume-builder"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Open Resume Builder <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Scan Results Dashboard */}
        {report && (
          <section id="audit-report" className="mt-12 scroll-mt-6 space-y-8">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 sm:p-8 shadow-sm">
              {/* Header with Score Dial and Rating */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-[var(--color-border)] pb-8">
                <div className="flex items-center gap-6">
                  {/* Score Dial */}
                  <div className="flex items-center gap-6">
                  {/* Score Donut Chart */}
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10">
                    <div className="grid size-24 place-items-center rounded-full" style={{ background: `conic-gradient(#f45b67 ${report.score}%, #22c993 ${report.score}% 100%)` }} aria-label={`${report.score}% AI-likelihood estimate`}>
                      <strong className="text-2xl font-bold">{report.score}%</strong>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">AI estimate</span>
                    </div>
                  </div>

                  {/* AI Likelihood & Human Estimate */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" /> {report.rating}
                    </div>
                    <span className="text-xs text-[var(--color-text-muted)]">{analyzedResults.length} pages analyzed</span>
                    <span className="text-xs text-[var(--color-text-muted)]">•</span>
                    <span className="text-xs text-[var(--color-text-muted)]">{analyzedWords} words reviewed</span>
                  </div>
                </div>

                {/* Per-Page Breakdown */}
                {analyzedResults.length > 0 && (
                  <div className="mt-4 flex flex-col sm:flex-row gap-2">
                    {analyzedResults.slice(0, 5).map((result, i) => (
                      <div key={i} className="flex items-center gap-1.5 rounded-sm bg-[var(--color-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text)]">
                        <span className="w-2 h-2 rounded-full" style={{ background: (result.aiLikelihood ?? report.score) > 50 ? '#f45b67' : '#22c993' }} />
                        Page {(result.pageIndex ?? i + 1)}: {(result.aiLikelihood ?? report.score)}%
                      </div>
                    ))}
                    {analyzedResults.length > 5 && (
                      <span className="text-[10px] text-[var(--color-text-muted)] sm:hidden">+{analyzedResults.length - 5} more pages</span>
                    )}
                  </div>
                )}

                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {report.rating}
                    </div>
                    <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--color-text)]">
                      ATS Readability Verdict
                    </h2>
                    <p className="mt-0.5 text-[10px] sm:text-sm text-[var(--color-text-muted)] max-w-xl leading-relaxed">
                      {report.summary}
                    </p>
                  </div>
                </div>

                {/* Report Action Buttons */}
                <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={handleCopyReport}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-card)] transition-colors"
                  >
                    {copiedReport ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedReport ? "Report Copied!" : "Copy Report"}</span>
                  </button>
                  <Link
                    href="/tools/resume-builder"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-500 transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Fix in Resume Builder</span>
                  </Link>
                </div>
              </div>

              {/* 4 Dimension Sub-Scores Grid */}
              <div className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
                <div className="rounded-sm border border-[var(--color-border)] bg-[var(--color-bg)] p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-[var(--color-text-muted)]">Keyword Match</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{report.breakdown.keywords.score}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${report.breakdown.keywords.score}%` }} />
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    {report.breakdown.keywords.found.length} skills found
                  </div>
                </div>

                <div className="rounded-sm border border-[var(--color-border)] bg-[var(--color-bg)] p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-[var(--color-text-muted)]">Impact & Metrics</span>
                    <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">{report.breakdown.impact.score}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full rounded-full bg-sky-500" style={{ width: `${report.breakdown.impact.score}%` }} />
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    Google XYZ alignment
                  </div>
                </div>

                <div className="rounded-sm border border-[var(--color-border)] bg-[var(--color-bg)] p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-[var(--color-text-muted)]">Action Verbs</span>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">{report.breakdown.actionVerbs.score}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full rounded-full bg-purple-500" style={{ width: `${report.breakdown.actionVerbs.score}%` }} />
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    {report.breakdown.actionVerbs.strong.length} power verbs used
                  </div>
                </div>

                <div className="rounded-sm border border-[var(--color-border)] bg-[var(--color-bg)] p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-[var(--color-text-muted)]">ATS Layout</span>
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">{report.breakdown.formatting.score}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full rounded-full bg-amber-500" style={{ width: `${report.breakdown.formatting.score}%` }} />
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    Parsable chronological format
                  </div>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="mt-8 flex items-center gap-1 border-b border-[var(--color-border)] text-xs font-medium overflow-x-auto pb-1">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`border-b-2 px-3 py-2 transition-all shrink-0 ${
                    activeTab === "overview"
                      ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  Overview & Strengths
                </button>
                <button
                  onClick={() => setActiveTab("keywords")}
                  className={`border-b-2 px-3 py-2 transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === "keywords"
                      ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  <span>Keywords & Skills Gap</span>
                  {report.breakdown.keywords.missing.length > 0 && (
                    <span className="rounded-full bg-rose-500/10 px-1.5 py-0.2 text-[10px] text-rose-500 font-bold">
                      {report.breakdown.keywords.missing.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab("impact")}
                  className={`border-b-2 px-3 py-2 transition-all shrink-0 ${
                    activeTab === "impact"
                      ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  Google XYZ Impact Fixes
                </button>
                <button
                  onClick={() => setActiveTab("critical")}
                  className={`border-b-2 px-3 py-2 transition-all shrink-0 flex items-center gap-1.5 ${
                    activeTab === "critical"
                      ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  <span>Critical Warnings</span>
                  {report.criticalIssues.length > 0 && (
                    <span className="rounded-full bg-amber-500/10 px-1.5 py-0.2 text-[10px] text-amber-500 font-bold">
                      {report.criticalIssues.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Tab Contents */}
              <div className="mt-6">
                {/* Tab 1: Overview */}
                {activeTab === "overview" && (
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Detected Strengths
                      </h4>
                      <ul className="mt-1.5 space-y-2 text-xs sm:text-sm text-[var(--color-text)]">
                        {report.strengths.map((str, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-500 font-bold">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                        <TrendingUp className="h-4 w-4" /> Recommended Optimizations
                      </h4>
                      <ul className="mt-1.5 space-y-2 text-xs sm:text-sm text-[var(--color-text)]">
                        {report.improvements.map((imp, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-sky-500 font-bold">→</span>
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Tab 2: Keywords */}
                {activeTab === "keywords" && (
                  <div className="space-y-6">
                    {/* Missing Skills */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" /> High-Value Keywords Missing from Your Resume:
                      </h4>
                      <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                        Applicant tracking algorithms heavily weigh these terms. Click any keyword to copy it to your clipboard:
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {report.breakdown.keywords.missing.length > 0 ? (
                          report.breakdown.keywords.missing.map((kw, i) => (
                            <button
                              key={i}
                              onClick={() => handleCopySingleKeyword(kw)}
                              className="group inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors"
                            >
                              <span>+ {kw}</span>
                              <span className="text-[10px] text-rose-500/80 group-hover:text-rose-500">
                                {copiedKeyword === kw ? "✓ Copied" : "Copy"}
                              </span>
                            </button>
                          ))
                        ) : (
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                            No critical keyword gaps detected! Your resume matches strong industry terminology.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Found Skills */}
                    <div className="border-t border-[var(--color-border)] pt-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle className="h-4 w-4" /> Successfully Parsed Skills:
                      </h4>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {report.breakdown.keywords.found.map((kw, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1 text-xs text-[var(--color-text)]"
                          >
                            ✓ {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Impact */}
                {activeTab === "impact" && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3">
                      <h4 className="text-xs font-bold text-sky-700 dark:text-sky-300">
                        Recruiter Formula: Accomplished [X], as measured by [Y], by doing [Z]
                      </h4>
                      <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                        {report.breakdown.impact.feedback}
                      </p>
                    </div>

                    {report.breakdown.impact.bulletsNeedingMetrics && report.breakdown.impact.bulletsNeedingMetrics.length > 0 && (
                      <div className="space-y-3">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text)]">
                          Bullets Requiring Quantifiable Metrics:
                        </h5>
                        {report.breakdown.impact.bulletsNeedingMetrics.map((bullet, i) => (
                          <div key={i} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs">
                            <div className="text-rose-600 dark:text-rose-400 font-medium">⚠️ Lacks quantifiable metric:</div>
                            <div className="mt-1 font-mono text-[var(--color-text-muted)] italic">&quot;{bullet}&quot;</div>
                            <div className="mt-2 text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                              <span>💡 Google XYZ Rewrite Idea:</span>
                              <span className="text-[var(--color-text)] font-normal not-italic">
                                Add a specific percentage (e.g. +35%), cost saved ($10K), or time reduction.
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 4: Critical Warnings */}
                {activeTab === "critical" && (
                  <div className="space-y-3">
                    {report.criticalIssues.length > 0 ? (
                      report.criticalIssues.map((iss, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200"
                        >
                          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
                          <div>
                            <span className="font-semibold">{iss}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        <span>No issues flagged by this review. Check the exported file and the employer requirements yourself.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="mt-16 space-y-6 border-t border-[var(--color-border)] pt-10 text-sm leading-7 text-[var(--color-text-muted)]">
          <h2 className="text-2xl font-semibold text-[var(--color-text)]">How to use this resume review</h2>
          <p>Upload a text-based PDF, DOCX or TXT file, or paste your resume. Check the extracted text before running a scan: a scanned PDF without selectable text needs transcription first. Add the actual job description to make keyword comparisons more relevant.</p>
          <h3 className="text-lg font-semibold text-[var(--color-text)]">What the score means</h3>
          <p>The score is ToolOut&apos;s review aid for contact details, resume sections, keywords, action verbs and measurable examples. It is not a result from an employer&apos;s applicant tracking system, an independently validated accuracy measure, or a prediction of an interview. Extraction can lose columns and formatting, so inspect the original document yourself.</p>
          <h3 className="text-lg font-semibold text-[var(--color-text)]">Review suggestions in context</h3>
          <p>A missing keyword does not mean you should add an unfamiliar skill. Include only experience you can explain and substantiate. For a bullet such as &ldquo;Maintained the reporting dashboard,&rdquo; describe what you changed and the actual result. Use a number only when you have evidence for it.</p>
          <h3 className="text-lg font-semibold text-[var(--color-text)]">Where your text goes</h3>
          <p>File text is extracted in your browser. Running a scan sends the extracted resume text and optional job description to ToolOut&apos;s server; AI analysis may also send that text to OpenRouter and its model provider. Remove details you do not want to share before scanning. See our <Link href="/privacy" className="underline">privacy policy</Link>.</p>
          <p>Use the <Link href="/tools/resume-builder" className="underline">resume builder</Link> to make revisions, then check the exported PDF for readable text, correct dates and complete contact details.</p>
        </section>
      </main>
    </div>
  );
}
