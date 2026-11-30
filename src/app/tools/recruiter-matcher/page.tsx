'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Copy,
  Check,
  Briefcase,
  Sparkles,
  RefreshCw,
  FileText,
  ChevronRight,
  Upload,
  AlertCircle,
  Target,
  TrendingUp,
  User,
  ThumbsUp,
} from 'lucide-react';
import {
  ToolShell,
  StepHeader,
  FieldGroup,
  Input,
  PrivacyNote,
  Badge,
} from '@/components/tool-shell';

interface AnalysisResult {
  score: number;
  rating: 'Exceptional Fit' | 'Strong Match' | 'Moderate Match' | 'Needs Optimization';
  ratingTone: 'success' | 'accent' | 'warning' | 'danger';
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
    title: 'Senior Full Stack Engineer',
    company: 'Stripe',
    text: `We are looking for a Senior Full Stack Engineer to scale our core global payment infrastructure.
Requirements:
- 4+ years of professional experience with React, TypeScript, Node.js, and REST APIs.
- Experience with PostgreSQL, Redis, distributed systems, and microservices architecture.
- Hands-on expertise with cloud platforms (AWS or GCP), Docker, CI/CD pipelines, and automated testing.
- Strong knowledge of web performance, security standards (OWASP), and state management.
- Bonus: Experience integrating AI/LLM models and building high-volume transactional pipelines.`,
  },
  {
    title: 'Frontend Tech Lead',
    company: 'Figma',
    text: `Seeking a Frontend Tech Lead to drive our next-generation browser workspace design system.
Requirements:
- Deep expertise in React, Next.js, modern JavaScript/TypeScript, and CSS/Tailwind.
- Proven track record leading UI architecture, web performance optimization (Core Web Vitals), and accessibility (WCAG).
- Experience with Canvas/WebGL rendering, state machines, and building fluid 60fps micro-animations.
- Experience mentoring engineers, conducting code reviews, and writing comprehensive unit/e2e tests (Jest, Cypress).`,
  },
  {
    title: 'Product Manager (SaaS & AI)',
    company: 'OpenAI',
    text: `Looking for an experienced Product Manager to lead user-facing generative AI tools.
Requirements:
- 3+ years in product management driving B2B or consumer SaaS products from conception to launch.
- Strong analytical skills, user research methodologies, A/B testing, and data-driven prioritization (SQL, Amplitude).
- Ability to bridge business goals with complex technical AI/LLM engineering capabilities.
- Exceptional written communication, product specs (PRD) creation, and stakeholder management.`,
  },
  {
    title: 'DevOps & Cloud Engineer',
    company: 'Datadog',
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
- B.A. in Economics & Business Administration | New York University (2019)`,
};

// Skill keywords database for local comparison
const SKILL_DATABASE = [
  'react', 'typescript', 'javascript', 'node.js', 'node', 'python', 'java', 'golang', 'c++', 'c#', 'rust', 'php', 'ruby',
  'html', 'css', 'tailwind', 'sass', 'sql', 'nosql', 'graphql', 'next.js', 'vue', 'angular', 'express', 'django', 'flask',
  'fastapi', 'spring boot', '.net', 'react native', 'flutter', 'swift', 'kotlin',
  'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'k8s', 'terraform', 'ci/cd', 'github actions', 'gitlab', 'jenkins',
  'linux', 'bash', 'postgresql', 'postgres', 'mongodb', 'redis', 'mysql', 'dynamodb', 'elasticsearch', 'supabase', 'firebase',
  'microservices', 'rest api', 'rest', 'grpc', 'distributed systems', 'kafka', 'rabbitmq', 'prometheus', 'grafana',
  'system design', 'owasp', 'oauth', 'jwt', 'testing', 'jest', 'cypress', 'playwright', 'unit testing', 'e2e', 'agile', 'scrum',
  'git', 'web performance', 'core web vitals', 'accessibility', 'wcag',
  'product management', 'prd', 'roadmap', 'a/b testing', 'amplitude', 'mixpanel', 'user research', 'analytics', 'okrs',
  'figma', 'wireframing', 'machine learning', 'ai', 'llm', 'data analysis', 'data science', 'nlp', 'pandas', 'pytorch', 'tensorflow',
];

export default function RecruiterMatcherPage() {
  // Target Job State
  const [activePreset, setActivePreset] = useState(0);
  const [targetCompany, setTargetCompany] = useState(PRESET_JDS[0].company);
  const [targetRole, setTargetRole] = useState(PRESET_JDS[0].title);
  const [jdText, setJdText] = useState(PRESET_JDS[0].text);

  // Candidate State
  const [candidateName, setCandidateName] = useState('Sarah Jenkins');
  const [resumeText, setResumeText] = useState(SAMPLE_RESUMES.tech);
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [extractMessage, setExtractMessage] = useState<string | null>(null);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Attempt to guess candidate name from the top line of resume
  const inferCandidateName = (text: string) => {
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 0) {
      const firstLine = lines[0];
      if (firstLine.length < 35 && /^[a-zA-Z\s.\-]+$/.test(firstLine)) {
        setCandidateName(firstLine);
      }
    }
  };

  // Parse Resume File (PDF, DOCX, TXT) client-side with zero server uploads
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtractingFile(true);
    setExtractMessage(null);
    try {
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.txt')) {
        const text = await file.text();
        setResumeText(text);
        inferCandidateName(text);
      } else if (fileName.endsWith('.docx')) {
        const mammoth = await import('mammoth');
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setResumeText(result.value);
        inferCandidateName(result.value);
      } else if (fileName.endsWith('.pdf')) {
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
          inferCandidateName(fullText);
        } else {
          setExtractMessage(
            'Could not extract selectable text from this PDF (it may be a scanned image). You can paste text directly.'
          );
        }
      } else {
        setExtractMessage('Please upload a .pdf, .docx, or .txt file.');
      }
    } catch (err) {
      console.error('Resume file extraction error:', err);
      setExtractMessage(
        'Error reading file. You can copy and paste your resume text directly into the box.'
      );
    } finally {
      setIsExtractingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Algorithmic ATS Compatibility Engine (runs locally in browser)
  const analysis: AnalysisResult = useMemo(() => {
    const jdLower = jdText.toLowerCase();
    const resumeLower = resumeText.toLowerCase();

    const jdDemandedSkills: string[] = [];
    SKILL_DATABASE.forEach((skill) => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(jdLower)) {
        jdDemandedSkills.push(skill);
      }
    });

    const matched: string[] = [];
    const missing: string[] = [];

    jdDemandedSkills.forEach((skill) => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(resumeLower)) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    const bonus: string[] = [];
    SKILL_DATABASE.forEach((skill) => {
      if (!jdDemandedSkills.includes(skill)) {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(resumeLower) && bonus.length < 5) {
          bonus.push(skill);
        }
      }
    });

    const metricsMatches =
      resumeText.match(/(\d+%\b|\$\d+|\b\d+\+\s*users|\b\d+\s*years|\b\d+x\b)/gi) || [];
    const metricsCount = metricsMatches.length;

    let calculatedScore = 50;
    if (jdDemandedSkills.length > 0) {
      const matchRatio = matched.length / jdDemandedSkills.length;
      calculatedScore = Math.round(matchRatio * 75);
    } else {
      calculatedScore = 70;
    }

    if (metricsCount >= 4) calculatedScore += 15;
    else if (metricsCount >= 2) calculatedScore += 8;

    if (resumeText.length > 500 && resumeText.length < 5000) calculatedScore += 10;

    const finalScore = Math.min(98, Math.max(25, calculatedScore));

    let rating: AnalysisResult['rating'] = 'Needs Optimization';
    let ratingTone: AnalysisResult['ratingTone'] = 'danger';
    if (finalScore >= 88) {
      rating = 'Exceptional Fit';
      ratingTone = 'success';
    } else if (finalScore >= 75) {
      rating = 'Strong Match';
      ratingTone = 'accent';
    } else if (finalScore >= 60) {
      rating = 'Moderate Match';
      ratingTone = 'warning';
    }

    const recs: string[] = [];
    if (missing.length > 0) {
      recs.push(
        `Incorporate high-priority missing keywords: ${missing
          .slice(0, 4)
          .map((m) => `"${m}"`)
          .join(', ')} into your Experience bullets or Skills section.`
      );
    }
    if (metricsCount < 3) {
      recs.push(
        "Quantify your achievements: Add specific measurable impact (e.g. 'increased throughput by 35%', 'reduced costs by $12k')."
      );
    }
    if (!resumeLower.includes('summary') && !resumeLower.includes('profile')) {
      recs.push(
        'Add a targeted 3-sentence Professional Summary at the top mentioning your key expertise.'
      );
    }
    recs.push(
      `Tailor your latest job title to closely resemble "${targetRole}" if your actual responsibilities aligned.`
    );

    const topSkills = matched.slice(0, 4).map((s) => s.toUpperCase()).join(', ');
    const pitch = `Hi Hiring Team at ${targetCompany || 'your company'},

I noticed your opening for the ${targetRole || 'position'} and wanted to reach out. Having worked extensively with ${topSkills || 'modern fullstack systems'}, my technical experience closely mirrors the challenges described in your job description.

A few relevant highlights from my background:
• Direct hands-on experience in ${matched.slice(0, 3).join(', ') || 'core domain technologies'}.
• Demonstrated impact delivering measurable results and scaling reliable software.
• Enthusiastic about ${targetCompany}'s mission and engineering standards.

I've attached my resume and would welcome the chance to connect for 10 minutes to discuss how I can contribute to your upcoming roadmap.

Best regards,
${candidateName}`;

    const summary = `${candidateName} matches ${matched.length} out of ${jdDemandedSkills.length} core technical requirements for ${targetRole} at ${targetCompany}.`;

    return {
      score: finalScore,
      rating,
      ratingTone,
      matchedKeywords: matched,
      missingKeywords: missing,
      bonusStrengths: bonus,
      metricsCount,
      recommendations: recs,
      pitch,
      summary,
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
${analysis.matchedKeywords.map((k) => `✓ ${k}`).join('\n')}

MISSING KEYWORDS (${analysis.missingKeywords.length}):
${analysis.missingKeywords.map((k) => `! ${k}`).join('\n')}

KEY RECOMMENDATIONS:
${analysis.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}

ELEVATOR OUTREACH PITCH:
${analysis.pitch}
======================================================`;
    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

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
        { label: 'Resume & JD Matcher' },
      ]}
      eyebrow="CAREER TOOL · JD KEYWORD MATCHER"
      title="Job Description & Resume Matcher."
      italicTitleWord="Matcher."
      description="Compare any candidate resume against any job description locally in your browser to uncover missing keywords, compute compatibility scores, and draft a tailored recruiter pitch."
      icon={<Briefcase className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-sand)"
      processingMode="client"
      badges={[
        { label: 'Local PDF & DOCX Parsing', variant: 'success' },
        { label: '80+ Skill Keywords', variant: 'neutral' },
        { label: 'Outreach Pitch Generator', variant: 'neutral' },
      ]}
      workspace={
        <div className="space-y-6">
          {/* Top Sample Quick-Load Bar */}
          <div
            className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-3"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-[var(--text-2)] mr-1">
                Load Sample:
              </span>
              <button
                type="button"
                onClick={() => {
                  setResumeText(SAMPLE_RESUMES.tech);
                  setCandidateName('Sarah Jenkins');
                  setTargetRole(PRESET_JDS[0].title);
                  setTargetCompany(PRESET_JDS[0].company);
                  setJdText(PRESET_JDS[0].text);
                  setActivePreset(0);
                }}
                className="editorial-btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Engineering Resume
              </button>
              <button
                type="button"
                onClick={() => {
                  setResumeText(SAMPLE_RESUMES.product);
                  setCandidateName('David Patel');
                  setTargetRole(PRESET_JDS[2].title);
                  setTargetCompany(PRESET_JDS[2].company);
                  setJdText(PRESET_JDS[2].text);
                  setActivePreset(2);
                }}
                className="editorial-btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Product Resume
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setResumeText('');
                setCandidateName('');
                setJdText('');
                setExtractMessage(null);
              }}
              className="theme-link text-xs font-semibold bg-transparent border-0 p-1 cursor-pointer"
            >
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: TWO INPUTS (RESUME & JOB DESCRIPTION) */}
            <div className="lg:col-span-6 space-y-6 min-w-0">
              {/* Card 1: Candidate Resume Input */}
              <div
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 md:p-6 space-y-4"
                style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
              >
                <StepHeader
                  step={1}
                  title="Your Resume (Any Candidate)"
                  subtitle="Upload a PDF/DOCX/TXT locally or paste resume text"
                  action={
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
                        className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        {isExtractingFile ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                        )}
                        <span>{isExtractingFile ? 'Reading...' : 'Upload PDF/DOCX'}</span>
                      </button>
                    </div>
                  }
                />

                {extractMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[var(--warning)] bg-[var(--warning-soft)] p-3 text-xs text-[var(--text)]"
                  >
                    <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{extractMessage}</span>
                  </div>
                )}

                <FieldGroup
                  label="Candidate Name"
                  htmlFor="rm-candidate-name"
                  action={<User className="w-3.5 h-3.5 text-[var(--text-3)]" aria-hidden="true" />}
                >
                  <Input
                    id="rm-candidate-name"
                    type="text"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="Candidate Full Name (e.g. Sarah Jenkins)"
                    style={inputStyle}
                  />
                </FieldGroup>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="rm-resume-text"
                      className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)]"
                    >
                      Resume Content / Work History
                    </label>
                    <span className="text-xs font-mono text-[var(--text-3)]">
                      {resumeText ? `${resumeText.split(/\s+/).filter(Boolean).length} words` : 'Empty'}
                    </span>
                  </div>
                  <textarea
                    id="rm-resume-text"
                    rows={9}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your full resume text here or upload a .pdf / .docx file above..."
                    className="w-full p-3.5 rounded-xl border font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Card 2: Target Job Description Input */}
              <div
                className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 md:p-6 space-y-4"
                style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
              >
                <StepHeader
                  step={2}
                  title="Target Job Description (Any Role)"
                  subtitle="Choose an industry preset or paste any live job posting"
                />

                {/* Presets Row */}
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_JDS.map((preset, idx) => (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => {
                        setActivePreset(idx);
                        setTargetRole(preset.title);
                        setTargetCompany(preset.company);
                        setJdText(preset.text);
                      }}
                      aria-pressed={activePreset === idx}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        activePreset === idx
                          ? 'bg-[var(--text)] text-[var(--bg)] border-[var(--border)]'
                          : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border-soft)] hover:border-[var(--border)] hover:text-[var(--text)]'
                      }`}
                    >
                      {preset.title.split(' ')[0]} ({preset.company})
                    </button>
                  ))}
                </div>

                {/* Role & Company Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldGroup label="Target Position / Title" htmlFor="rm-target-role">
                    <Input
                      id="rm-target-role"
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Senior Software Engineer"
                      style={inputStyle}
                    />
                  </FieldGroup>
                  <FieldGroup label="Target Company" htmlFor="rm-target-company">
                    <Input
                      id="rm-target-company"
                      type="text"
                      value={targetCompany}
                      onChange={(e) => setTargetCompany(e.target.value)}
                      placeholder="e.g. Stripe, Google, Airbnb"
                      style={inputStyle}
                    />
                  </FieldGroup>
                </div>

                {/* JD Text Area */}
                <div>
                  <label
                    htmlFor="rm-jd-text"
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--text-2)] block mb-1.5"
                  >
                    Job Description Requirements Text
                  </label>
                  <textarea
                    id="rm-jd-text"
                    rows={8}
                    value={jdText}
                    onChange={(e) => {
                      setJdText(e.target.value);
                      setActivePreset(-1);
                    }}
                    placeholder="Paste the full job requirements or posting here..."
                    className="w-full p-3.5 rounded-xl border font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                    style={inputStyle}
                  />
                </div>

                <PrivacyNote
                  runsInBrowser={true}
                  customText="100% Private & Client-side: Resume parsing, keyword comparison, and pitch generation run locally in your browser."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={copyPitch}
                  className="editorial-btn-primary flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedPitch ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {copiedPitch ? 'Pitch Copied to Clipboard!' : 'Copy Tailored Recruiter Pitch'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={copyReport}
                  className="editorial-btn-secondary px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedReport ? (
                    <Check className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                  ) : (
                    <FileText className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copiedReport ? 'Report Copied' : 'Copy Full Report'}</span>
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: LIVE ATS COMPATIBILITY REPORT & BREAKDOWN */}
            <div className="lg:col-span-6 space-y-6 min-w-0">
              {!resumeText.trim() && !jdText.trim() ? (
                <div
                  className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-8 min-h-[420px] flex flex-col items-center justify-center text-center space-y-4"
                  style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
                >
                  <div
                    className="w-14 h-14 rounded-2xl border-[1.5px] border-[var(--border)] flex items-center justify-center text-[var(--text)]"
                    style={{
                      backgroundColor: 'var(--art-marigold)',
                      boxShadow: '3px 3px 0 var(--shadow-hard)',
                    }}
                  >
                    <Target className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <Badge variant="neutral" size="sm">
                    ATS Match Engine
                  </Badge>
                  <h2 className="text-lg font-bold text-[var(--text)]">
                    Match Scorecard Waiting for Input
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-2)] max-w-md leading-relaxed">
                    Paste your resume and target job requirements on the left (or pick an industry preset) to compute keyword matching, gap analysis, and a tailored outreach pitch.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setResumeText(SAMPLE_RESUMES.tech);
                      setCandidateName('Sarah Jenkins');
                    }}
                    className="editorial-btn-primary px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Load Tech Sample Resume
                  </button>
                </div>
              ) : (
                /* Main Scorecard Card */
                <div
                  className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5"
                  style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
                >
                  {/* Top Score Banner */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-soft)] pb-5">
                    <div className="min-w-0">
                      <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-3)]">
                        Live ATS Match Score
                      </span>
                      <h2 className="text-xl font-bold text-[var(--text)] mt-1 flex flex-wrap items-center gap-2">
                        <span>{candidateName || 'Candidate'}</span>
                        <span className="text-xs font-normal text-[var(--text-2)]">
                          → {targetCompany}
                        </span>
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-4xl font-black text-[var(--text)] font-mono tracking-tight leading-none">
                          {analysis.score}%
                        </div>
                        <div className="text-xs text-[var(--text-3)] font-mono uppercase mt-1">
                          Compatibility
                        </div>
                      </div>
                      <Badge variant={analysis.ratingTone} size="md">
                        {analysis.rating}
                      </Badge>
                    </div>
                  </div>

                  {/* Metrics Breakdown Bar */}
                  <div className="grid grid-cols-3 gap-2.5 pb-4 border-b border-[var(--border-soft)] text-center">
                    <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                      <div className="text-lg font-bold text-[var(--success)] font-mono">
                        {analysis.matchedKeywords.length}
                      </div>
                      <div className="text-xs text-[var(--text-2)] font-medium">
                        Keywords Matched
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                      <div className="text-lg font-bold text-[var(--warning)] font-mono">
                        {analysis.missingKeywords.length}
                      </div>
                      <div className="text-xs text-[var(--text-2)] font-medium">
                        Missing Skills
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                      <div className="text-lg font-bold text-[var(--accent)] font-mono">
                        {analysis.metricsCount}
                      </div>
                      <div className="text-xs text-[var(--text-2)] font-medium">
                        Quantified Metrics
                      </div>
                    </div>
                  </div>

                  {/* Matched Keywords vs Missing Keywords */}
                  <div className="space-y-5">
                    {/* Matched Keywords */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)] mb-2.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                        <span>Matched Keywords in Resume ({analysis.matchedKeywords.length})</span>
                      </h3>
                      {analysis.matchedKeywords.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.matchedKeywords.map((k) => (
                            <span
                              key={k}
                              className="px-2.5 py-1 rounded-lg bg-[var(--success-soft)] border border-[var(--success)] text-[var(--text)] text-xs font-mono font-medium"
                            >
                              ✓ {k}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--text-3)] italic">
                          No direct keyword overlap found. Consider customizing your resume.
                        </p>
                      )}
                    </div>

                    {/* Missing Keywords */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)] mb-2.5 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-[var(--warning)]" aria-hidden="true" />
                        <span>
                          Missing Keywords Demanded by Recruiter ({analysis.missingKeywords.length})
                        </span>
                      </h3>
                      {analysis.missingKeywords.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.missingKeywords.map((k) => (
                            <span
                              key={k}
                              className="px-2.5 py-1 rounded-lg bg-[var(--warning-soft)] border border-[var(--warning)] text-[var(--text)] text-xs font-mono font-medium"
                            >
                              + Add &quot;{k}&quot;
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--success)] font-semibold flex items-center gap-1.5">
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Excellent! No major required skills are missing.</span>
                        </p>
                      )}
                    </div>

                    {/* Actionable Recommendations */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)] mb-2.5 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                        <span>How to Increase Your Score for this Role:</span>
                      </h3>
                      <div className="space-y-2">
                        {analysis.recommendations.map((rec, i) => (
                          <div
                            key={i}
                            className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-xs text-[var(--text)] flex items-start gap-2.5 leading-relaxed"
                          >
                            <span className="w-5 h-5 rounded-full bg-[var(--surface)] border border-[var(--border-soft)] text-[var(--text)] font-mono font-bold flex items-center justify-center shrink-0 text-xs mt-0.5">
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
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)] flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                          <span>Generated Recruiter Pitch</span>
                        </h3>
                        <button
                          type="button"
                          onClick={copyPitch}
                          className="theme-link text-xs inline-flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
                        >
                          {copiedPitch ? (
                            <Check className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedPitch ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-3.5 rounded-xl bg-[var(--input)] border border-[var(--border-soft)] text-xs font-mono text-[var(--text)] whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                        {analysis.pitch}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {/* Cross-Link to ATS Friendly Resume Builder */}
              <div
                className="p-5 rounded-2xl border-[1.5px] border-[var(--border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--art-sand)',
                  boxShadow: '4px 4px 0 var(--shadow-hard)',
                }}
              >
                <div>
                  <Badge variant="neutral" size="sm">
                    COMPANION TOOL
                  </Badge>
                  <h3 className="text-sm font-bold text-[var(--text)] mt-1.5">
                    Need an ATS-Compliant Resume?
                  </h3>
                  <p className="text-xs text-[var(--text-2)] mt-0.5 leading-relaxed">
                    Use our resume builder to create a single-column resume, then review the exported PDF before applying.
                  </p>
                </div>
                <Link
                  href="/tools/resume-builder"
                  className="editorial-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 inline-flex items-center gap-1.5 no-underline"
                >
                  <span>Build Resume</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      }
      whyUseTitle="Targeted Resume & Job Description Alignment"
      whyUseIntro="Applicant tracking systems and technical recruiters scan for exact stack keywords and measurable outcomes. Spot skill gaps against any role description before submitting your application."
      whyUseFeatures={[
        {
          title: 'Local PDF & DOCX Parsing',
          description:
            'Extract resume text directly inside your browser using local document parsers with zero server uploads.',
        },
        {
          title: 'Weighted Skill & Metric Scoring',
          description:
            'Matches 80+ engineering, cloud, architecture, and product terms alongside quantified impact metrics (%, $, latency, scale).',
        },
        {
          title: 'Tailored Recruiter Outreach Pitch',
          description:
            'Synthesizes a ready-to-send cold outreach message highlighting your matched competencies for the target company.',
        },
      ]}
      idealWorkflowsTitle="Ideal Recruiting & Job Search Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Pre-Application Gap Audits',
          description:
            'Compare a live job posting against your resume to spot missing core technologies before submitting your application.',
        },
        {
          title: 'Cold Hiring Manager Outreach',
          description:
            'Generate and copy a concise pitch highlighting overlapping skills for LinkedIn InMail or direct email outreach.',
        },
        {
          title: 'Recruiter Candidate Screening',
          description:
            'Evaluate candidate resumes against technical JD checklists locally with instant compatibility scorecards.',
        },
      ]}
      faqs={[
        {
          question: 'Does the Resume Matcher upload my resume to a server?',
          answer:
            'No. PDF, DOCX, and TXT extraction plus all keyword matching, metric detection, and pitch generation run 100% locally in your web browser.',
        },
        {
          question: 'How is the compatibility percentage calculated?',
          answer:
            'The scorecard identifies demanded technical and product skills inside the target job description, checks how many appear in your resume, and factors in quantified impact metrics (percentages, dollar impact, scale) and overall length.',
        },
        {
          question: 'Should I add every missing keyword to my resume?',
          answer:
            'Only add keywords and technologies you actually have experience with and can defend in technical interviews. Use missing keyword tags to spot terminology mismatches (for example, writing "Postgres" vs "PostgreSQL").',
        },
      ]}
      relatedToolIds={['ats-checker', 'resume-builder', 'word-counter']}
    />
  );
}
