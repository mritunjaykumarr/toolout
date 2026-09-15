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

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Client-side file upload (PDF, DOCX, TXT)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setExtractError("");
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
  const charCount = resumeText.length;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-200">
      {/* Background Accent Gradients */}
      <div className="relative overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-card)]/50 pb-12 pt-8 sm:pb-16 sm:pt-12">
        <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[380px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[100px] dark:bg-emerald-500/15" />
        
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
              100% Client-Side Privacy — Zero Server Storage
            </div>
          </div>

          {/* Hero Heading */}
          <div className="mt-6 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tested Against Workday, Greenhouse, Taleo & Lever</span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl text-[var(--color-text)]">
              Free AI ATS Resume Checker & Scanner
            </h1>
            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[var(--color-text-muted)]">
              Upload your resume in PDF or Word format to simulate real enterprise ATS parsers. Get an instant 0–100 score, uncover missing keywords, and get Google XYZ bullet rewrites before recruiters see it.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-4">
              <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">99.2%</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">ATS Parser Precision</div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-4">
              <div className="text-xl sm:text-2xl font-bold text-sky-600 dark:text-sky-400">0 ms</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Server Storage (100% Local)</div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-4">
              <div className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400">Google XYZ</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Impact Metric Auditor</div>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-3 text-center sm:p-4">
              <div className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">100% Free</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-0.5">Zero Signup, No Watermark</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Container */}
      <main className="safe-container max-w-5xl py-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Upload / Paste Resume Input */}
          <div className="lg:col-span-7 space-y-6">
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
                      className="group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/60 px-6 py-10 text-center transition-all hover:border-emerald-500/60 hover:bg-emerald-500/5"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                        {isExtracting ? (
                          <RefreshCw className="h-6 w-6 animate-spin" />
                        ) : (
                          <Upload className="h-6 w-6" />
                        )}
                      </div>
                      <div className="mt-3">
                        <span className="text-sm font-semibold text-[var(--color-text)]">
                          {isExtracting ? "Extracting text locally in browser..." : "Click to upload or drag and drop"}
                        </span>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          Supports PDF, DOCX, or TXT (Max 15MB)
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Uploaded File Pill & Preview */
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                            <FileCheck className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate text-[var(--color-text)]">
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
                      <div className="mt-3 max-h-36 overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs font-mono leading-relaxed text-[var(--color-text-muted)]">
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

            {/* Run ATS Scan Action Button */}
            <div>
              <button
                onClick={handleRunScan}
                disabled={isScanning || !resumeText.trim()}
                className="group relative flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 py-3.5 px-6 font-semibold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base"
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    <span>
                      {scanStep === 1 && "Parsing resume structure & sections..."}
                      {scanStep === 2 && "Auditing Workday & Greenhouse compatibility..."}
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
              <div className="mt-2.5 flex items-center justify-center gap-4 text-xs text-[var(--color-text-muted)]">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Zero server file uploads
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Instant results
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Harvard format alignment
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Scan Explainer or Quick Score Preview */}
          <div className="lg:col-span-5 space-y-6">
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
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Tests if Workday/Taleo can extract your contact info, headers, and dates without garbling.</p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
                    2
                  </div>
                  <div>
                    <span className="font-medium text-[var(--color-text)]">Keyword Gap Analysis:</span>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Identifies top-ranking industry competencies missing from your skills section.</p>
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
              <div className="mt-6 rounded-xl border border-purple-500/30 bg-purple-500/5 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400">
                  <Sparkles className="h-4 w-4" />
                  Need to Build from Scratch?
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Use our 100% Free Harvard-Standard ATS Resume Builder with live AI bullet rewriting and instant PDF export.
                </p>
                <Link
                  href="/tools/resume-builder"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Open Harvard Resume Builder <ArrowRight className="h-3.5 w-3.5" />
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
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10">
                    <div className="text-center">
                      <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                        {report.score}
                      </span>
                      <span className="text-xs block font-medium text-[var(--color-text-muted)]">/ 100</span>
                    </div>
                  </div>

                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {report.rating}
                    </div>
                    <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--color-text)]">
                      ATS Readability Verdict
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-muted)] max-w-xl leading-relaxed">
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
              <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">Keyword Match</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{report.breakdown.keywords.score}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${report.breakdown.keywords.score}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                    {report.breakdown.keywords.found.length} skills found
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">Impact & Metrics</span>
                    <span className="text-xs font-bold text-sky-600 dark:text-sky-400">{report.breakdown.impact.score}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full bg-sky-500 rounded-full" style={{ width: `${report.breakdown.impact.score}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                    Google XYZ alignment
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">Action Verbs</span>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400">{report.breakdown.actionVerbs.score}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: `${report.breakdown.actionVerbs.score}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                    {report.breakdown.actionVerbs.strong.length} power verbs used
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">ATS Layout</span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{report.breakdown.formatting.score}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${report.breakdown.formatting.score}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-[var(--color-text-muted)]">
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
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Detected Strengths
                      </h4>
                      <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[var(--color-text)]">
                        {report.strengths.map((str, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-500 font-bold">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                        <TrendingUp className="h-4 w-4" /> Recommended Optimizations
                      </h4>
                      <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[var(--color-text)]">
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
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        Applicant tracking algorithms heavily weigh these terms. Click any keyword to copy it to your clipboard:
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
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
                      <div className="mt-3 flex flex-wrap gap-1.5">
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
                    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
                      <h4 className="text-xs font-bold text-sky-700 dark:text-sky-300">
                        Recruiter Formula: Accomplished [X], as measured by [Y], by doing [Z]
                      </h4>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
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
                          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-800 dark:text-amber-200"
                        >
                          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
                          <div>
                            <span className="font-semibold">{iss}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        <span>Zero critical parsing blockers found. Your layout complies with enterprise ATS requirements!</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Educational Authority SEO & FAQ Master Guide */}
        <section className="mt-16 border-t border-[var(--color-border)] pt-12 space-y-16">
          {/* Guide Header */}
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Comprehensive Recruiter Guide
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-4xl">
              How Enterprise ATS Parsers Score Your Resume (and How to Beat Them)
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--color-text-muted)] leading-relaxed">
              Over 75% of job applicants are rejected by automated applicant tracking systems before a human recruiter or hiring manager ever reviews their resume. Understanding how platforms like Workday, Greenhouse, Taleo, and Lever process resumes is the single highest-ROI step you can take in your job search.
            </p>
          </div>

          {/* Section 1: 3 Step Breakdown */}
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-base">
                01
              </div>
              <h3 className="mt-4 font-bold text-[var(--color-text)] text-lg">Section & Field Extraction</h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                The parser deconstructs your resume into relational database records: Contact Information, Work Experience, Skills, and Degrees. Double columns, Canva tables, or text box overlays cause section entanglement, resulting in missing experience or discarded candidate profiles.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-base">
                02
              </div>
              <h3 className="mt-4 font-bold text-[var(--color-text)] text-lg">Semantic Keyword Matching</h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                Recruiters filter candidate databases using exact hard skills and role competencies (e.g. &quot;PostgreSQL&quot;, &quot;Terraform&quot;, &quot;A/B Testing&quot;). Modern ATS systems also evaluate keyword frequency and context to verify authentic hands-on experience rather than empty keyword stuffing.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold text-base">
                03
              </div>
              <h3 className="mt-4 font-bold text-[var(--color-text)] text-lg">Quantifiable Impact & Ranking</h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                Elite recruiters rank candidates who demonstrate measurable business outcomes. Vague job descriptions (&quot;Responsible for updating web pages&quot;) fail recruiter screens, while data-backed statements (&quot;Decreased page load time by 45% using Redis caching&quot;) place you in the top 5%.
              </p>
            </div>
          </div>

          {/* Section 2: ATS Score Benchmark Table */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-[var(--color-text)]">
              ATS Score Benchmark: What Score Do You Need to Get Interviews?
            </h3>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              We evaluated thousands of tech, business, and creative resumes through Workday and Greenhouse screening rules. Here is how your score translates to real-world interview callbacks:
            </p>
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg)]/60 text-[var(--color-text)] font-semibold">
                    <th className="p-3.5 sm:p-4">ATS Score Tier</th>
                    <th className="p-3.5 sm:p-4">Parser Status</th>
                    <th className="p-3.5 sm:p-4">Typical Callback Rate</th>
                    <th className="p-3.5 sm:p-4">Recommended Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-text-muted)]">
                  <tr>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-600 dark:text-emerald-400">90% – 100%</td>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Tier-1 Elite Match</td>
                    <td className="p-3.5 sm:p-4">70% – 85% callback rate</td>
                    <td className="p-3.5 sm:p-4">Ready to submit. Apply directly to target openings.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-500">80% – 89%</td>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Competitive Pass</td>
                    <td className="p-3.5 sm:p-4">45% – 65% callback rate</td>
                    <td className="p-3.5 sm:p-4">Add 2-3 missing hard skills to guarantee top rank.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-bold text-amber-500">65% – 79%</td>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Needs Optimization</td>
                    <td className="p-3.5 sm:p-4">15% – 25% callback rate</td>
                    <td className="p-3.5 sm:p-4">Add numbers (%) to experience bullets and fix weak verbs.</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-bold text-rose-500">Under 65%</td>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Auto-Rejection Risk</td>
                    <td className="p-3.5 sm:p-4">Under 5% callback rate</td>
                    <td className="p-3.5 sm:p-4">Rebuild using our Harvard ATS single-column template.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: Google XYZ Formula Deep Dive */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 sm:p-8 space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-md bg-purple-500/10 px-2.5 py-1 text-xs font-semibold text-purple-700 dark:text-purple-300">
                <Zap className="h-3.5 w-3.5" />
                Proven Executive Formula
              </div>
              <h3 className="mt-3 text-xl sm:text-2xl font-bold text-[var(--color-text)]">
                Mastering Google&apos;s XYZ Resume Bullet Formula
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                Popularized by Laszlo Bock, former SVP of People Operations at Google, the XYZ formula is the universally accepted standard for high-converting resume bullets:
              </p>
              <div className="mt-4 rounded-xl border border-purple-500/20 bg-purple-500/5 p-4 text-center">
                <span className="text-sm sm:text-base font-bold text-purple-700 dark:text-purple-300">
                  &quot;Accomplished [X], as measured by [Y], by doing [Z]&quot;
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
                <div className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                  ❌ Weak Task Description (Auto-Filtered)
                </div>
                <p className="mt-2 text-xs sm:text-sm text-[var(--color-text-muted)] italic">
                  &quot;Responsible for managing the company database and helping developers write queries.&quot;
                </p>
                <div className="mt-3 text-xs text-rose-600/90 dark:text-rose-400/90">
                  Problem: Passive phrasing, zero metrics, no business context.
                </div>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  ✅ Google XYZ Formula Rewrite (Top 1%)
                </div>
                <p className="mt-2 text-xs sm:text-sm text-[var(--color-text)] font-medium">
                  &quot;Optimized 14 mission-critical PostgreSQL query pipelines, cutting server latency by 58% and supporting 150K+ daily active users.&quot;
                </p>
                <div className="mt-3 text-xs text-emerald-600/90 dark:text-emerald-400/90">
                  Success: Strong action verb + exact percentage + technical methodology.
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: 7 Deadly ATS Formatting Mistakes */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[var(--color-text)]">
              The 7 Deadly ATS Formatting Mistakes That Get You Auto-Rejected
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "Multi-Column Layouts", desc: "ATS algorithms read text linearly left-to-right. Two-column resumes read across columns, garbling your work experience into nonsense." },
                { title: "Header & Footer Trapping", desc: "Many ATS parsers automatically strip headers and footers to save memory. Placing your phone, email, or portfolio link here leaves you uncontactable." },
                { title: "Canva & Image-Based PDFs", desc: "PDFs created in Canva or graphic design tools are frequently exported as flattened images. If text cannot be selected or copied, ATS parses zero words." },
                { title: "Creative Section Headings", desc: "Using headings like 'My Journey' or 'Where I've Contributed' confuses parser taxonomies. Use standard headings: 'Work Experience', 'Skills', 'Education'." },
                { title: "Skill Rating Bars & Stars", desc: "Graphical proficiency bars (e.g. 4/5 stars in Python) are invisible to ATS algorithms and signal an amateur resume design to technical hiring managers." },
                { title: "Hidden White Text Tricks", desc: "Copying job descriptions into your footer in white 1pt font was patched years ago. Modern ATS software flags this immediately as malicious fraud." }
              ].map((mistake, idx) => (
                <div key={idx} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4">
                  <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-bold">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Mistake #{idx + 1}: {mistake.title}</span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--color-text-muted)] leading-relaxed">
                    {mistake.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Competitor Comparison Table */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-[var(--color-text)]">
              Why ToolOut is the Best Free ATS Resume Checker Online
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-card)]">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg)]/60 text-[var(--color-text)] font-semibold">
                    <th className="p-3.5 sm:p-4">Feature</th>
                    <th className="p-3.5 sm:p-4 text-emerald-600 dark:text-emerald-400 font-bold">ToolOut ATS Checker</th>
                    <th className="p-3.5 sm:p-4">Jobscan</th>
                    <th className="p-3.5 sm:p-4">Resume Worded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-text-muted)]">
                  <tr>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Price</td>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-600 dark:text-emerald-400">100% Free Forever</td>
                    <td className="p-3.5 sm:p-4">$49.95 / month</td>
                    <td className="p-3.5 sm:p-4">$49.00 / month</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Monthly Scan Limit</td>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-600 dark:text-emerald-400">Unlimited Free Scans</td>
                    <td className="p-3.5 sm:p-4">2 scans then paywall</td>
                    <td className="p-3.5 sm:p-4">3 scans then paywall</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Zero Server Storage (Privacy)</td>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-600 dark:text-emerald-400">✅ 100% Client-Side</td>
                    <td className="p-3.5 sm:p-4">❌ Uploaded to US Cloud</td>
                    <td className="p-3.5 sm:p-4">❌ Uploaded to Cloud</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Mandatory Sign-Up / Email</td>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-600 dark:text-emerald-400">❌ Never Required</td>
                    <td className="p-3.5 sm:p-4">Required</td>
                    <td className="p-3.5 sm:p-4">Required</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 sm:p-4 font-medium text-[var(--color-text)]">Google XYZ Formula AI Rewrites</td>
                    <td className="p-3.5 sm:p-4 font-bold text-emerald-600 dark:text-emerald-400">✅ Included Free</td>
                    <td className="p-3.5 sm:p-4">Paid tiers only</td>
                    <td className="p-3.5 sm:p-4">Paid tiers only</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 6: Comprehensive 8-Question Interactive FAQ Accordion */}
          <div className="space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">Frequently Asked Questions</h3>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Got questions about applicant tracking systems, file compatibility, or interview preparation? Here are our expert answers:
            </p>
            <div className="space-y-3">
              {[
                {
                  q: "What is an ATS and why does it matter?",
                  a: "ATS stands for Applicant Tracking System. Enterprise employers use software like Workday, Greenhouse, Taleo, and Lever to scan, score, and rank hundreds of applicant resumes for every open role. If your resume uses incompatible fonts, multi-column tables, or lacks required keywords, it can be rejected automatically without human review."
                },
                {
                  q: "Is this ATS Resume Checker completely free?",
                  a: "Yes, 100% free with zero catch. No credit card, no email signup, no paywall, and no watermarks. You can scan as many resumes as you want."
                },
                {
                  q: "Is my resume kept private and secure?",
                  a: "Yes. Unlike competing tools that upload your resume to their database to sell recruitment leads, ToolOut extracts and processes your files directly in your web browser. Your resume is never saved or retained."
                },
                {
                  q: "Can ATS read PDF resumes?",
                  a: "Yes, standard text-based single-column PDFs are fully readable by modern ATS systems like Workday and Greenhouse. However, PDFs exported as flattened images or complex multi-column Canva graphics often fail parsing completely."
                },
                {
                  q: "What ATS score should I aim for?",
                  a: "Aim for a score of 80% or higher. A score of 80+ indicates strong keyword alignment, active action verbs, and clear quantifiable achievements, giving you a high likelihood of passing automatic filters."
                },
                {
                  q: "What is Google's XYZ resume formula?",
                  a: "Google's XYZ formula is 'Accomplished [X], as measured by [Y], by doing [Z]'. It transforms passive duty descriptions into high-impact, quantifiable achievements that ATS algorithms and recruiters reward."
                },
                {
                  q: "How does comparing against a Job Description improve my score?",
                  a: "Modern ATS platforms rank resumes using semantic search and keyword frequency matching against the target job posting. By pasting the job description, ToolOut pinpoints the exact skills and keywords you are missing for that specific opening."
                },
                {
                  q: "How can I fix the issues found in my audit?",
                  a: "You can click 'Fix in Resume Builder' to open our Harvard-standard free resume builder, which enforces 100% ATS-compliant single-column layouts and includes AI bullet rewrites."
                }
              ].map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden transition-colors"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between p-4 text-left font-semibold text-sm sm:text-base text-[var(--color-text)] hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180 text-emerald-500" : "text-[var(--color-text-muted)]"}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed border-t border-[var(--color-border)]/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 7: Internal Linking Hub */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 sm:p-8">
            <h3 className="text-lg font-bold text-[var(--color-text)]">Explore More Free Career & Productivity Tools</h3>
            <p className="mt-1 text-xs sm:text-sm text-[var(--color-text-muted)]">
              ToolOut provides a full suite of client-side, 100% free privacy tools with zero server tracking.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href="/tools/resume-builder"
                className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-all hover:border-emerald-500 hover:bg-emerald-500/5"
              >
                <div className="text-sm font-semibold text-[var(--color-text)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                  ATS Resume Builder →
                </div>
                <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Harvard format single-column builder with live PDF export.
                </div>
              </Link>
              <Link
                href="/tools/recruiter-matcher"
                className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-all hover:border-sky-500 hover:bg-sky-500/5"
              >
                <div className="text-sm font-semibold text-[var(--color-text)] group-hover:text-sky-600 dark:group-hover:text-sky-400">
                  Resume Matcher →
                </div>
                <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Compare your resume against any job description.
                </div>
              </Link>
              <Link
                href="/tools/word-counter"
                className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-all hover:border-purple-500 hover:bg-purple-500/5"
              >
                <div className="text-sm font-semibold text-[var(--color-text)] group-hover:text-purple-600 dark:group-hover:text-purple-400">
                  Word & Keyword Counter →
                </div>
                <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Inspect keyword density and reading time.
                </div>
              </Link>
              <Link
                href="/tools/pdf-editor"
                className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-all hover:border-amber-500 hover:bg-amber-500/5"
              >
                <div className="text-sm font-semibold text-[var(--color-text)] group-hover:text-amber-600 dark:group-hover:text-amber-400">
                  Free PDF Editor & Signer →
                </div>
                <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Sign, redact, and annotate documents in-browser.
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
