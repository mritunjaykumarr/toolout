'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  RefreshCw,
  Award,
  Target,
  TrendingUp,
  FileCheck,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import {
  ToolShell,
  StepHeader,
  ModeTabs,
  PrivacyNote,
  Badge,
} from '@/components/tool-shell';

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
- B.A. in Economics & Business Administration | New York University (2019)`,
};

const SAMPLE_JDS = [
  {
    role: 'Senior Full Stack Engineer',
    text: `We are looking for a Senior Full Stack Engineer with deep experience in React, Next.js, TypeScript, and Node.js.
Requirements:
- 4+ years building production web applications and distributed systems.
- Strong knowledge of PostgreSQL, Redis caching, and Docker containerization.
- Hands-on experience with AWS Cloud infrastructure and automated CI/CD pipelines.
- Proven experience delivering measurable performance optimizations and high-concurrency systems.`,
  },
  {
    role: 'Lead DevOps / Platform Engineer',
    text: `Seeking a DevOps Engineer to manage high-availability Kubernetes clusters and Terraform infrastructure.
Requirements:
- Production expertise with Kubernetes, Docker, Helm, and Terraform IaC.
- Hands-on proficiency in AWS/GCP, Prometheus, Grafana, and CI/CD pipelines.
- Strong scripting in Bash and Python for infrastructure automation.`,
  },
  {
    role: 'Senior Product Manager',
    text: `Seeking a data-driven Senior Product Manager for our core B2B SaaS platform.
Requirements:
- 4+ years of product management experience managing agile roadmaps and PRDs.
- Proven success conducting user research and running A/B testing campaigns.
- Proficiency in SQL, Amplitude, Mixpanel, and data-informed decision making.`,
  },
];

export default function AtsCheckerPage() {
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');
  const [scanError, setScanError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Target Job Description State
  const [showJdInput, setShowJdInput] = useState(false);
  const [targetJobDescription, setTargetJobDescription] = useState('');

  // Scan & Report State
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [report, setReport] = useState<AtsAuditReport | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'keywords' | 'impact' | 'critical'>('overview');
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);

  // Client-side file upload (PDF, DOCX, TXT)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setExtractError('');
    setScanError('');
    setResumeText('');
    setReport(null);
    setFileName(file.name);
    setFileSize(file.size);

    try {
      const name = file.name.toLowerCase();

      if (name.endsWith('.txt')) {
        const text = await file.text();
        setResumeText(text);
      } else if (name.endsWith('.docx')) {
        const mammoth = await import('mammoth');
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        if (result.value.trim()) {
          setResumeText(result.value);
        } else {
          setExtractError('The DOCX appears empty or formatted without standard text.');
        }
      } else if (name.endsWith('.pdf')) {
        const pdfjs = await import('pdfjs-dist');
        if (!pdfjs.GlobalWorkerOptions.workerSrc) {
          pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
        }
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
        const doc = await loadingTask.promise;
        let fullText = '';

        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item: any) => item.str || '');
          fullText += strings.join(' ') + '\n';
        }

        if (fullText.trim()) {
          setResumeText(fullText);
        } else {
          setExtractError(
            'Could not extract selectable text from this PDF. It may be a scanned image. Try copy-pasting your text directly.'
          );
        }
      } else {
        setExtractError('Please upload a .pdf, .docx, or .txt file.');
      }
    } catch (err) {
      console.error('File extraction error:', err);
      setExtractError(
        "Error reading file locally. You can switch to the 'Paste Text' tab to paste directly."
      );
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadSample = (key: 'tech' | 'product') => {
    setResumeText(SAMPLE_RESUMES[key]);
    setFileName(
      key === 'tech'
        ? 'Sample_Software_Engineer_Resume.txt'
        : 'Sample_Product_Manager_Resume.txt'
    );
    setFileSize(1024 * 3);
    setExtractError('');
    setScanError('');
  };

  const handleResetResume = () => {
    setResumeText('');
    setFileName('');
    setFileSize(null);
    setReport(null);
    setExtractError('');
    setScanError('');
  };

  // Run ATS Scan via /api/ai-resume
  const handleRunScan = async () => {
    if (!resumeText.trim()) {
      setScanError('Please upload a resume file or paste your resume text first.');
      return;
    }

    setScanError('');
    setIsScanning(true);
    setScanStep(1);

    const stepInterval = setInterval(() => {
      setScanStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 1200);

    try {
      const response = await fetch('/api/ai-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'ats_check',
          payload: {
            resumeText: resumeText.trim(),
            targetJobDescription: targetJobDescription.trim() || undefined,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to scan resume');

      const data = await response.json();
      if (data.result && typeof data.result.score === 'number') {
        setReport(data.result);
        setTimeout(() => {
          document.getElementById('audit-report')?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      } else {
        throw new Error('Invalid report response format');
      }
    } catch (err) {
      console.error('ATS Scan failed:', err);
      setScanError('Scan failed to complete. Please try again.');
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
${report.breakdown.keywords.missing.join(', ')}

Critical Issues:
${report.criticalIssues.join('\n')}

Key Recommendations:
${report.improvements.join('\n')}`;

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

  const inputStyle = {
    backgroundColor: 'var(--input)',
    color: 'var(--text)',
    borderColor: 'var(--border-soft)',
    boxShadow: '2px 2px 0 var(--border-soft)',
  };

  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Career', href: '/tools' },
        { label: 'AI ATS Resume Checker' },
      ]}
      eyebrow="CAREER TOOL · RESUME AUDIT"
      title="Free AI ATS Resume Checker."
      italicTitleWord="Checker."
      description="Review your PDF, DOCX, or text resume for structure, keywords, and quantifiable impact. The score is a writing aid, not an employer ATS result or interview guarantee."
      icon={<FileCheck className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-sage)"
      processingMode="hybrid"
      trustItems={['Local PDF/DOCX parsing', 'Online AI audit via /api', 'No sign-up required']}
      badges={[
        { label: 'PDF / DOCX / TXT', variant: 'success' },
        { label: 'Google XYZ Impact Auditor', variant: 'neutral' },
        { label: 'Online AI Analysis', variant: 'warning' },
      ]}
      modeTabs={
        <ModeTabs
          tabs={[
            {
              id: 'upload',
              label: 'Upload File (PDF / DOCX / TXT)',
              icon: <Upload className="w-4 h-4" />,
            },
            {
              id: 'paste',
              label: 'Paste Resume Text',
              icon: <FileText className="w-4 h-4" />,
            },
          ]}
          activeTab={inputMode}
          onChange={(id) => setInputMode(id as 'upload' | 'paste')}
          helperText="Files are parsed locally in your browser before running an optional online scan"
        />
      }
      workspace={
        <div className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left Column: Upload / Paste Resume Input */}
            <div className="lg:col-span-8 space-y-6 min-w-0">
              {/* Step 1: Provide Resume */}
              <div
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5"
                style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
              >
                <StepHeader
                  step={1}
                  title="Provide Your Resume"
                  subtitle="Upload a text-based PDF, DOCX, or TXT file, or paste your resume content"
                  badge={
                    fileSize ? (
                      <Badge variant="neutral" size="sm">
                        {(fileSize / 1024).toFixed(1)} KB
                      </Badge>
                    ) : undefined
                  }
                />

                {/* Upload File Zone */}
                {inputMode === 'upload' && (
                  <div className="space-y-4">
                    {!resumeText ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className="group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-soft)] bg-[var(--surface-2)] px-6 py-8 text-center transition-all hover:border-[var(--border)] hover:bg-[var(--surface)]"
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.docx,.txt"
                          onChange={handleFileUpload}
                          className="hidden"
                          aria-label="Upload resume PDF, DOCX, or TXT file"
                        />
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--accent)] group-hover:scale-105 transition-transform">
                          {isExtracting ? (
                            <RefreshCw className="h-6 w-6 animate-spin" aria-hidden="true" />
                          ) : (
                            <Upload className="h-6 w-6" aria-hidden="true" />
                          )}
                        </div>
                        <div className="mt-3">
                          <span className="text-sm font-semibold text-[var(--text)]">
                            {isExtracting
                              ? 'Extracting text locally in browser...'
                              : 'Click to upload or drag and drop'}
                          </span>
                          <p className="mt-1 text-xs text-[var(--text-3)]">
                            Supports PDF, DOCX, or TXT (Max 15MB)
                          </p>
                        </div>
                      </div>
                    ) : (
                      /* Uploaded File Pill & Preview */
                      <div className="rounded-xl border border-[var(--success)] bg-[var(--success-soft)] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] text-[var(--success)]">
                              <FileCheck className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate text-[var(--text)]">
                                {fileName || 'Extracted Resume Document'}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-[var(--text-2)] font-mono">
                                <span>{wordCount} words</span>
                                <span>•</span>
                                <span>{charCount} chars</span>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleResetResume}
                            className="editorial-btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Change File
                          </button>
                        </div>
                        {/* Text Excerpt */}
                        <div className="max-h-36 overflow-y-auto rounded-xl border border-[var(--border-soft)] bg-[var(--input)] p-3 text-xs font-mono leading-relaxed text-[var(--text-2)]">
                          {resumeText.slice(0, 450)}
                          {resumeText.length > 450 ? '...' : ''}
                        </div>
                      </div>
                    )}

                    {extractError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-[var(--warning)] bg-[var(--warning-soft)] p-3 text-xs text-[var(--text)]"
                      >
                        <AlertTriangle className="h-4 w-4 text-[var(--warning)] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{extractError}</span>
                      </div>
                    )}

                    {/* Sample Resumes Fast Selector */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                      <span className="text-[var(--text-2)] font-medium">
                        Don&apos;t have a file ready?
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadSample('tech')}
                          className="editorial-btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Try Software Engineer Sample
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLoadSample('product')}
                          className="editorial-btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          Try Product Manager Sample
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Paste Text Zone */}
                {inputMode === 'paste' && (
                  <div className="space-y-3">
                    <textarea
                      rows={12}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your full resume text here (Contact details, Summary, Skills, Work Experience, Education)..."
                      aria-label="Resume text content"
                      className="w-full rounded-xl border p-3.5 text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                      style={inputStyle}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-2)]">
                      <span className="font-mono">{wordCount} words detected</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleLoadSample('tech')}
                          className="theme-link text-xs bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Load Tech Sample
                        </button>
                        <span className="text-[var(--text-3)]">•</span>
                        <button
                          type="button"
                          onClick={() => handleLoadSample('product')}
                          className="theme-link text-xs bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Load Product Sample
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Optional Target Job Description Section */}
              <div
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
              >
                <button
                  type="button"
                  onClick={() => setShowJdInput(!showJdInput)}
                  aria-expanded={showJdInput}
                  className="w-full flex cursor-pointer items-center justify-between gap-3 bg-transparent border-0 p-0 text-left"
                >
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Target className="h-5 w-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    <span className="font-semibold text-sm sm:text-base text-[var(--text)]">
                      2. Compare With Job Description
                    </span>
                    <Badge variant="neutral" size="sm">
                      Optional
                    </Badge>
                  </div>
                  <span className="text-[var(--text-2)]">
                    {showJdInput ? (
                      <ChevronUp className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {showJdInput && (
                  <div className="mt-4 space-y-3 pt-4 border-t border-[var(--border-soft)]">
                    <p className="text-xs text-[var(--text-2)] leading-relaxed">
                      Paste the target job posting to compute your exact Keyword Match % and uncover must-have skills requested by the hiring team:
                    </p>
                    <textarea
                      rows={6}
                      value={targetJobDescription}
                      onChange={(e) => setTargetJobDescription(e.target.value)}
                      placeholder="Paste full job description requirements (e.g. from LinkedIn, Indeed, Greenhouse, or Workday)..."
                      aria-label="Target job description"
                      className="w-full rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                      style={inputStyle}
                    />
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[var(--text-2)] font-medium">Quick presets:</span>
                      {SAMPLE_JDS.map((jd, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setTargetJobDescription(jd.text)}
                          className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--border)] transition-colors cursor-pointer"
                        >
                          {jd.role}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <PrivacyNote
                  runsInBrowser={false}
                  customText="Running a scan sends your extracted resume text and optional job description to ToolOut's server and may send them to an AI provider. Remove sensitive details first."
                />
                <div className="px-1 text-xs text-[var(--text-2)]">
                  Read full{' '}
                  <Link href="/privacy" className="theme-link">
                    Privacy details
                  </Link>{' '}
                  before submitting text.
                </div>
              </div>

              {scanError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] p-3.5 text-xs font-medium text-[var(--danger)]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{scanError}</span>
                </div>
              )}

              {/* Run ATS Scan Action Button */}
              <div>
                <button
                  type="button"
                  onClick={handleRunScan}
                  disabled={isScanning || isExtracting || !resumeText.trim()}
                  className="editorial-btn-primary group flex w-full items-center justify-center gap-2.5 rounded-xl py-3.5 px-6 font-semibold text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" aria-hidden="true" />
                      <span>
                        {scanStep === 1 && 'Parsing resume structure & sections...'}
                        {scanStep === 2 && 'Reviewing extracted resume text...'}
                        {scanStep === 3 && 'Evaluating Google XYZ impact metrics...'}
                        {scanStep >= 4 && 'Finalizing comprehensive ATS score report...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" aria-hidden="true" />
                      <span>Run Free ATS Deep Scan</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--text-2)]">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    Text sent for analysis
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    Instant results
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    Review before applying
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Audit Explainer */}
            <div className="lg:col-span-4 space-y-6 min-w-0">
              <div
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
                style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
              >
                <h2 className="font-bold text-base text-[var(--text)] flex items-center gap-2">
                  <Award className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>What We Audit in Real Time</span>
                </h2>
                <ul className="mt-4 space-y-4 text-xs sm:text-sm text-[var(--text-2)]">
                  {[
                    {
                      n: '1',
                      title: 'ATS Layout & Parseability:',
                      body: 'Checks the extracted text for contact details and resume sections; cannot validate an employer parser.',
                    },
                    {
                      n: '2',
                      title: 'Keyword Gap Analysis:',
                      body: 'Compares text with the supplied job description or general keyword suggestions.',
                    },
                    {
                      n: '3',
                      title: 'Google XYZ Impact Metrics:',
                      body: 'Checks whether your bullets contain quantifiable numbers (%, $, latency, scale) or just task descriptions.',
                    },
                    {
                      n: '4',
                      title: 'Active Power Verbs:',
                      body: 'Flags weak passive phrasing ("helped with", "worked on") and suggests stronger action verbs.',
                    },
                  ].map((item) => (
                    <li key={item.n} className="flex items-start gap-2.5">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--art-marigold)] text-xs font-bold font-mono text-[var(--text)] mt-0.5"
                      >
                        {item.n}
                      </span>
                      <div>
                        <span className="font-semibold text-[var(--text)]">{item.title}</span>
                        <p className="text-xs text-[var(--text-2)] mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Cross-Link Card to Resume Builder */}
                <div
                  className="mt-6 rounded-xl border-[1.5px] border-[var(--border)] p-4 space-y-2"
                  style={{
                    backgroundColor: 'var(--art-sand)',
                    boxShadow: '3px 3px 0 var(--shadow-hard)',
                  }}
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                    <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Need to Build from Scratch?</span>
                  </div>
                  <p className="text-xs text-[var(--text-2)] leading-relaxed">
                    Use our free single-column resume builder with optional AI writing assistance and PDF export.
                  </p>
                  <Link
                    href="/tools/resume-builder"
                    className="theme-link inline-flex items-center gap-1 text-xs font-semibold"
                  >
                    <span>Open Resume Builder</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Scan Results Dashboard */}
          {report && (
            <section id="audit-report" className="scroll-mt-6 space-y-6">
              <div
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8"
                style={{ boxShadow: '6px 6px 0 var(--shadow-hard)' }}
              >
                {/* Header with Score Box and Rating */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-[var(--border-soft)] pb-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                    <div
                      className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--art-marigold)]"
                      style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
                      aria-label={`${report.score}% ATS Compatibility Score`}
                    >
                      <strong className="text-3xl font-black font-mono text-[var(--text)] leading-none">
                        {report.score}%
                      </strong>
                      <span className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                        ATS Score
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3.5 h-3.5" />}>
                          {report.rating}
                        </Badge>
                        <span className="text-xs font-mono text-[var(--text-2)]">
                          {wordCount} words reviewed
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-[var(--text)]">
                        ATS Readability Verdict
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--text-2)] max-w-xl leading-relaxed">
                        {report.summary}
                      </p>
                    </div>
                  </div>

                  {/* Report Action Buttons */}
                  <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
                    <button
                      type="button"
                      onClick={handleCopyReport}
                      className="editorial-btn-secondary flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      {copiedReport ? (
                        <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedReport ? 'Report Copied!' : 'Copy Report'}</span>
                    </button>
                    <Link
                      href="/tools/resume-builder"
                      className="editorial-btn-primary flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold no-underline"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Fix in Resume Builder</span>
                    </Link>
                  </div>
                </div>

                {/* 4 Dimension Sub-Scores Grid */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text)]">Keyword Match</span>
                      <span className="font-bold font-mono text-[var(--success)]">
                        {report.breakdown.keywords.score}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--success)]"
                        style={{ width: `${report.breakdown.keywords.score}%` }}
                      />
                    </div>
                    <div className="text-xs text-[var(--text-2)]">
                      {report.breakdown.keywords.found.length} skills found
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text)]">Impact &amp; Metrics</span>
                      <span className="font-bold font-mono text-[var(--accent)]">
                        {report.breakdown.impact.score}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${report.breakdown.impact.score}%` }}
                      />
                    </div>
                    <div className="text-xs text-[var(--text-2)]">Google XYZ alignment</div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text)]">Action Verbs</span>
                      <span className="font-bold font-mono text-[var(--warning)]">
                        {report.breakdown.actionVerbs.score}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--warning)]"
                        style={{ width: `${report.breakdown.actionVerbs.score}%` }}
                      />
                    </div>
                    <div className="text-xs text-[var(--text-2)]">
                      {report.breakdown.actionVerbs.strong.length} power verbs used
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text)]">ATS Layout</span>
                      <span className="font-bold font-mono text-[var(--text)]">
                        {report.breakdown.formatting.score}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--text)]"
                        style={{ width: `${report.breakdown.formatting.score}%` }}
                      />
                    </div>
                    <div className="text-xs text-[var(--text-2)]">Parsable chronological format</div>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div
                  role="tablist"
                  aria-label="Audit report sections"
                  className="mt-7 flex items-center gap-2 border-b border-[var(--border-soft)] text-xs font-semibold overflow-x-auto pb-2"
                >
                  {[
                    { id: 'overview', label: 'Overview & Strengths' },
                    {
                      id: 'keywords',
                      label: 'Keywords & Skills Gap',
                      count: report.breakdown.keywords.missing.length,
                      countType: 'danger' as const,
                    },
                    { id: 'impact', label: 'Google XYZ Impact Fixes' },
                    {
                      id: 'critical',
                      label: 'Critical Warnings',
                      count: report.criticalIssues.length,
                      countType: 'warning' as const,
                    },
                  ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={`rounded-xl px-3.5 py-2 transition-all shrink-0 inline-flex items-center gap-1.5 border cursor-pointer ${
                          isActive
                            ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]'
                            : 'bg-[var(--surface-2)] text-[var(--text-2)] border-transparent hover:text-[var(--text)]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {typeof tab.count === 'number' && tab.count > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-mono font-bold ${
                              isActive
                                ? 'bg-[var(--surface)] text-[var(--text)]'
                                : tab.countType === 'danger'
                                ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                                : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Contents */}
                <div className="mt-6">
                  {/* Tab 1: Overview */}
                  {activeTab === 'overview' && (
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="rounded-xl border border-[var(--success)] bg-[var(--success-soft)] p-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--success)] flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Detected Strengths</span>
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[var(--text)]">
                          {report.strengths.map((str, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[var(--success)] font-bold">✓</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                          <TrendingUp className="h-4 w-4" aria-hidden="true" />
                          <span>Recommended Optimizations</span>
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs sm:text-sm text-[var(--text)]">
                          {report.improvements.map((imp, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-[var(--accent)] font-bold">→</span>
                              <span>{imp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Keywords */}
                  {activeTab === 'keywords' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--danger)] flex items-center gap-1.5">
                          <AlertCircle className="h-4 w-4" aria-hidden="true" />
                          <span>High-Value Keywords Missing from Your Resume:</span>
                        </h3>
                        <p className="mt-1 text-xs text-[var(--text-2)]">
                          Applicant tracking algorithms heavily weigh these terms. Click any keyword to copy it to your clipboard:
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {report.breakdown.keywords.missing.length > 0 ? (
                            report.breakdown.keywords.missing.map((kw, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handleCopySingleKeyword(kw)}
                                className="inline-flex items-center gap-2 rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--border)] transition-colors cursor-pointer"
                              >
                                <span className="text-[var(--danger)]">+ {kw}</span>
                                <span className="text-xs font-mono text-[var(--text-2)]">
                                  {copiedKeyword === kw ? 'Copied' : 'Copy'}
                                </span>
                              </button>
                            ))
                          ) : (
                            <p className="text-xs text-[var(--success)] font-semibold">
                              No critical keyword gaps detected! Your resume matches strong industry terminology.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-[var(--border-soft)] pt-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--success)] flex items-center gap-1.5">
                          <CheckCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Successfully Parsed Skills:</span>
                        </h3>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {report.breakdown.keywords.found.map((kw, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center rounded-lg border border-[var(--border-soft)] bg-[var(--surface-2)] px-2.5 py-1 text-xs font-mono text-[var(--text)]"
                            >
                              ✓ {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Impact */}
                  {activeTab === 'impact' && (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-4">
                        <h3 className="text-xs font-bold text-[var(--accent)] uppercase tracking-wider">
                          Recruiter Formula: Accomplished [X], as measured by [Y], by doing [Z]
                        </h3>
                        <p className="mt-1.5 text-xs text-[var(--text-2)] leading-relaxed">
                          {report.breakdown.impact.feedback}
                        </p>
                      </div>

                      {report.breakdown.impact.bulletsNeedingMetrics &&
                        report.breakdown.impact.bulletsNeedingMetrics.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                              Bullets Requiring Quantifiable Metrics:
                            </h4>
                            {report.breakdown.impact.bulletsNeedingMetrics.map((bullet, i) => (
                              <div
                                key={i}
                                className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 text-xs space-y-2"
                              >
                                <div className="text-[var(--danger)] font-semibold flex items-center gap-1.5">
                                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>Lacks quantifiable metric:</span>
                                </div>
                                <div className="font-mono text-[var(--text-2)] italic">
                                  &quot;{bullet}&quot;
                                </div>
                                <div className="text-[var(--success)] font-semibold flex items-start gap-1.5">
                                  <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                                  <span>
                                    Google XYZ Rewrite Idea:{' '}
                                    <span className="text-[var(--text)] font-normal">
                                      Add a specific percentage (e.g. +35%), cost saved ($10K), or time reduction.
                                    </span>
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  )}

                  {/* Tab 4: Critical Warnings */}
                  {activeTab === 'critical' && (
                    <div className="space-y-3">
                      {report.criticalIssues.length > 0 ? (
                        report.criticalIssues.map((iss, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2.5 rounded-xl border border-[var(--warning)] bg-[var(--warning-soft)] p-3.5 text-xs sm:text-sm text-[var(--text)]"
                          >
                            <AlertTriangle
                              className="h-5 w-5 shrink-0 text-[var(--warning)] mt-0.5"
                              aria-hidden="true"
                            />
                            <span className="font-semibold">{iss}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-[var(--success)] bg-[var(--success-soft)] p-3.5 text-sm text-[var(--text)]">
                          <CheckCircle2
                            className="h-5 w-5 text-[var(--success)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>
                            No issues flagged by this review. Check the exported file and the employer requirements yourself.
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      }
      whyUseTitle="How to Use This Resume Review"
      whyUseIntro="Upload a text-based PDF, DOCX, or TXT file, or paste your resume. Inspect extracted text before scanning—scanned PDFs without selectable text need transcription first—and include a target job description for sharper keyword analysis."
      whyUseFeatures={[
        {
          title: 'Local Document Extraction',
          description:
            'PDF, Word (DOCX), and TXT resumes are parsed right inside your browser so you can inspect extracted text before requesting analysis.',
        },
        {
          title: 'Google XYZ Impact Audit',
          description:
            'Evaluates bullet points for measurable outcomes (percentages, revenue, latency, scale) and highlights passive phrasing.',
        },
        {
          title: 'Job Description Gap Check',
          description:
            'Optionally paste a target job posting to pinpoint missing domain terminology and structure gaps before submitting.',
        },
      ]}
      idealWorkflowsTitle="Ideal Resume Review Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Pre-Application Resume Audit',
          description:
            'Verify contact details, chronological section headers, and readable structure before uploading to company portals.',
        },
        {
          title: 'Tailoring to a Specific Job Posting',
          description:
            'Compare your bullet points against a real job description and incorporate only skills you can genuinely substantiate.',
        },
        {
          title: 'Iterative Bullet Rewriting',
          description:
            'Identify vague task bullets lacking metrics, then revise and export a clean single-column PDF in the Resume Builder.',
        },
      ]}
      faqs={[
        {
          question: 'What does the ATS review score mean?',
          answer:
            "The score is ToolOut's review aid for contact details, resume sections, keywords, action verbs, and measurable examples. It is not a result from an employer's applicant tracking system, an independently validated accuracy measure, or a prediction of an interview. Extraction can lose columns and formatting, so inspect the original document yourself.",
        },
        {
          question: 'How should I act on missing keywords and bullet suggestions?',
          answer:
            'A missing keyword does not mean you should add an unfamiliar skill—include only experience you can explain and substantiate. For a bullet such as "Maintained the reporting dashboard," describe what you changed and the actual result using numbers only where you have evidence.',
        },
        {
          question: 'Where does my resume text go during a scan?',
          answer: (
            <span>
              File text is extracted in your browser. Running a scan sends the extracted resume text and optional job description to ToolOut&apos;s server; AI analysis may also send that text to OpenRouter and its model provider. Remove details you do not want to share before scanning. See our{' '}
              <Link href="/privacy" className="theme-link">
                privacy policy
              </Link>{' '}
              or edit revisions in the{' '}
              <Link href="/tools/resume-builder" className="theme-link">
                resume builder
              </Link>
              .
            </span>
          ),
        },
      ]}
      relatedToolIds={['resume-builder', 'recruiter-matcher', 'word-counter']}
    />
  );
}
