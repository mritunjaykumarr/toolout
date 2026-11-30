'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import {
  Download,
  Eye,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Printer,
  FileDown,
  Upload,
  AlertCircle,
  ShieldCheck,
  ChevronDown,
  Sliders,
  Loader2,
  Wand2,
  Zap,
  Bot,
  X,
  Target,
  TrendingUp,
  Award,
  AlertTriangle,
} from 'lucide-react';
import { generateAtsPdf } from '@/lib/resumePdfGenerator';
import {
  ToolShell,
  Badge,
  PrivacyNote,
} from '@/components/tool-shell';

export interface AtsAuditReport {
  score: number;
  rating: string;
  summary: string;
  breakdown: {
    keywords: { score: number; found: string[]; missing: string[] };
    impact: { score: number; feedback: string; bulletsNeedingMetrics?: string[] };
    actionVerbs: { score: number; strong: string[]; weak: string[] };
    formatting: { score: number; feedback: string };
  };
  criticalIssues: string[];
  improvements: string[];
  strengths: string[];
}

interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: string[];
}

interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  year: string;
  gpa?: string;
}

interface ProjectItem {
  id: string;
  name: string;
  tech: string;
  link: string;
  bullets: string[];
}

interface ResumeData {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  projects: ProjectItem[];
  certifications: string[];
}

const DEFAULT_RESUME: ResumeData = {
  fullName: 'Sarah Jenkins',
  title: 'Senior Full Stack Software Engineer',
  email: 'sarah.jenkins@example.com',
  phone: '+1 (555) 349-2810',
  location: 'San Francisco, CA',
  website: 'https://sarahjenkins.dev',
  linkedin: 'linkedin.com/in/sarahjenkins',
  github: 'github.com/sarahjenkins',
  summary:
    'Results-driven Senior Full Stack Engineer with 5+ years of experience architecting high-throughput web applications, cloud microservices, and modern React/TypeScript frontends. Proven track record reducing API response latency by 58% and spearheading enterprise migrations serving 150,000+ daily active users.',
  skills:
    'TypeScript, JavaScript (ES6+), React, Next.js, Node.js, Express, Python, PostgreSQL, Redis, Docker, Kubernetes, AWS (S3, EC2, Lambda), RESTful APIs, System Design, CI/CD, Git, Jest, Tailwind CSS',
  experiences: [
    {
      id: 'exp-1',
      role: 'Senior Full Stack Engineer',
      company: 'CloudScale Systems',
      location: 'San Francisco, CA',
      startDate: '2022',
      endDate: 'Present',
      isCurrent: true,
      bullets: [
        'Architected and deployed a multi-tenant analytics dashboard utilizing React 19, TypeScript, and Node.js microservices, scaling to 150,000+ daily active users.',
        'Redesigned PostgreSQL indexing and introduced Redis caching layers, reducing server response latency by 58% across all core endpoints.',
        'Spearheaded containerization initiative with Docker and AWS ECS, streamlining automated deployment cycle from 45 minutes down to 6 minutes.',
        'Mentored a team of 4 junior engineers, establishing comprehensive unit testing standards with Jest that elevated test coverage to 94%.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Full Stack Software Developer',
      company: 'Nexus Digital Labs',
      location: 'Austin, TX',
      startDate: '2019',
      endDate: '2022',
      isCurrent: false,
      bullets: [
        'Engineered client-facing web application interfaces using Next.js and Tailwind CSS, increasing mobile user conversion by 34%.',
        'Constructed secure RESTful APIs with Node.js and Express, implementing JWT authentication, role-based access control, and rate limiting.',
        'Automated CI/CD workflows using GitHub Actions, eliminating manual deployment errors and reducing rollback frequency by 80%.',
      ],
    },
  ],
  educations: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      school: 'University of California, Berkeley',
      location: 'Berkeley, CA',
      year: '2019',
      gpa: '3.85 GPA • Magna Cum Laude',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'High-Volume Email Automation Engine',
      tech: 'Node.js, Express, Gmail API OAuth2, TypeScript',
      link: 'github.com/sarahjenkins/email-engine',
      bullets: [
        'Built resilient email dispatch pipeline processing 10,000+ personalized emails with dynamic variable tokens and 99.2% delivery rate.',
        'Implemented token bucket rate limiter to adhere to strict Google API quotas without dropping tasks.',
      ],
    },
  ],
  certifications: [
    'AWS Certified Solutions Architect – Associate (2023)',
    'Certified Kubernetes Application Developer (CKAD)',
  ],
};

const BLANK_RESUME: ResumeData = {
  fullName: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  website: '',
  linkedin: '',
  github: '',
  summary: '',
  skills: '',
  experiences: [
    {
      id: 'exp-1',
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: true,
      bullets: [''],
    },
  ],
  educations: [
    {
      id: 'edu-1',
      degree: '',
      school: '',
      location: '',
      year: '',
      gpa: '',
    },
  ],
  projects: [],
  certifications: [],
};

export default function ResumeBuilderPage() {
  const [resume, setResume] = useState<ResumeData>(DEFAULT_RESUME);
  const [template, setTemplate] = useState<'ivy' | 'modern' | 'minimal'>('ivy');
  const [fontSize, setFontSize] = useState<'compact' | 'normal' | 'spacious'>('normal');
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const printAreaRef = useRef<HTMLDivElement>(null);
  const fileImportRef = useRef<HTMLInputElement>(null);
  const moreActionsRef = useRef<HTMLDivElement>(null);
  const [showMoreActions, setShowMoreActions] = useState(false);

  // Close utility dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (moreActionsRef.current && !moreActionsRef.current.contains(event.target as Node)) {
        setShowMoreActions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // AI & Interactive States
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiToast, setAiToast] = useState<string | null>(null);
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);

  // AI ATS Checker & Audit States
  const [showAtsCheckerModal, setShowAtsCheckerModal] = useState(false);
  const [atsChecking, setAtsChecking] = useState(false);
  const [atsReport, setAtsReport] = useState<AtsAuditReport | null>(null);
  const [targetJobDescription, setTargetJobDescription] = useState('');
  const [showJdInput, setShowJdInput] = useState(false);
  const [auditTab, setAuditTab] = useState<'overview' | 'keywords' | 'impact' | 'fixes'>('overview');

  const showToast = (msg: string) => {
    setAiToast(msg);
    setTimeout(() => setAiToast(null), 3500);
  };

  // Load from LocalStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem('toolout_resume_data');
      if (saved) {
        setResume(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Autosave to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('toolout_resume_data', JSON.stringify(resume));
    } catch {
      // ignore
    }
  }, [resume]);

  // Real-time ATS Health Score Calculation
  const atsScore = useMemo(() => {
    let score = 0;
    const checks: { label: string; pass: boolean; points: number }[] = [];

    const hasContact = !!(resume.fullName && resume.email && resume.phone && resume.location);
    score += hasContact ? 20 : 5;
    checks.push({
      label: 'Complete Contact Information (Name, Email, Phone, Location)',
      pass: hasContact,
      points: 20,
    });

    const hasSummary = resume.summary && resume.summary.length > 80;
    score += hasSummary ? 15 : 0;
    checks.push({
      label: 'Targeted Professional Summary (>80 characters)',
      pass: !!hasSummary,
      points: 15,
    });

    const hasExp =
      resume.experiences.length >= 1 && resume.experiences.every((e) => e.bullets.length >= 2);
    score += hasExp ? 25 : resume.experiences.length > 0 ? 10 : 0;
    checks.push({
      label: 'Detailed Work Experience (2+ bullet points per role)',
      pass: !!hasExp,
      points: 25,
    });

    const actionVerbs = [
      'architected',
      'spearheaded',
      'engineered',
      'developed',
      'led',
      'redesigned',
      'deployed',
      'automated',
      'optimized',
      'increased',
      'reduced',
      'streamlined',
      'constructed',
    ];
    const resumeStr = JSON.stringify(resume).toLowerCase();
    const verbMatches = actionVerbs.filter((v) => resumeStr.includes(v));
    const hasActionVerbs = verbMatches.length >= 4;
    score += hasActionVerbs ? 15 : verbMatches.length > 0 ? 8 : 0;
    checks.push({
      label: `Strong Action Verbs (${verbMatches.length}/4+ found)`,
      pass: hasActionVerbs,
      points: 15,
    });

    const metricsMatches =
      resumeStr.match(/(\d+%\b|\$\d+|\b\d+\+\s*users|\b\d+\s*years|\b\d+x\b)/gi) || [];
    const hasMetrics = metricsMatches.length >= 3;
    score += hasMetrics ? 15 : metricsMatches.length > 0 ? 7 : 0;
    checks.push({
      label: `Quantified Metrics & Impact (${metricsMatches.length}/3+ numbers or % found)`,
      pass: hasMetrics,
      points: 15,
    });

    const hasSkills = resume.skills && resume.skills.split(',').length >= 5;
    score += hasSkills ? 10 : 0;
    checks.push({
      label: 'Skills Keyword List (5+ relevant skills)',
      pass: !!hasSkills,
      points: 10,
    });

    return {
      score: Math.min(100, score),
      checks,
    };
  }, [resume]);

  // Optional online AI assistance; errors leave the existing draft intact.
  const handleAiEnhanceSummary = async () => {
    setAiLoading('summary');
    try {
      const res = await fetch('/api/ai-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'enhance_summary',
          payload: {
            title: resume.title,
            currentSummary: resume.summary,
            skills: resume.skills,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Online assistance is unavailable. Your draft has not changed.');
        return;
      }
      if (data.result && typeof data.result === 'string') {
        setResume((prev) => ({ ...prev, summary: data.result }));
        showToast('Professional summary enhanced with ATS keywords.');
      }
    } catch {
      showToast('Could not enhance summary at this time.');
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiEnhanceBullet = async (expId: string, bIdx: number) => {
    const exp = resume.experiences.find((e) => e.id === expId);
    if (!exp) return;
    const currentBullet = exp.bullets[bIdx] || '';
    setAiLoading(`bullet-${expId}-${bIdx}`);
    try {
      const res = await fetch('/api/ai-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'enhance_bullet',
          payload: {
            role: exp.role,
            company: exp.company,
            bullet: currentBullet,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Online assistance is unavailable. Your draft has not changed.');
        return;
      }
      if (data.result && typeof data.result === 'string') {
        updateExpBullet(expId, bIdx, data.result);
        showToast("Bullet rewritten using Google's XYZ formula.");
      }
    } catch {
      showToast('Could not rewrite bullet.');
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiGenerateBullets = async (expId: string) => {
    const exp = resume.experiences.find((e) => e.id === expId);
    if (!exp) return;
    setAiLoading(`gen-bullets-${expId}`);
    try {
      const res = await fetch('/api/ai-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'generate_bullets',
          payload: {
            role: exp.role,
            company: exp.company,
            skills: resume.skills,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Online assistance is unavailable. Your draft has not changed.');
        return;
      }
      if (data.result && Array.isArray(data.result)) {
        setResume((prev) => ({
          ...prev,
          experiences: prev.experiences.map((e) =>
            e.id === expId ? { ...e, bullets: [...e.bullets, ...data.result] } : e
          ),
        }));
        showToast(`Generated ${data.result.length} high-impact ATS bullets.`);
      }
    } catch {
      showToast('Could not generate bullets.');
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiSuggestSkills = async () => {
    setAiLoading('skills');
    try {
      const res = await fetch('/api/ai-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'suggest_skills',
          payload: {
            title: resume.title,
            currentSkills: resume.skills,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Online assistance is unavailable. Your draft has not changed.');
        return;
      }
      if (data.result && Array.isArray(data.result)) {
        setSuggestedSkills(data.result);
        showToast('Suggested relevant ATS skills below.');
      }
    } catch {
      showToast('Could not suggest skills.');
    } finally {
      setAiLoading(null);
    }
  };

  const handleAddSkill = (skill: string) => {
    setResume((prev) => {
      const current = prev.skills ? prev.skills.trim() : '';
      const updated = current ? `${current}, ${skill}` : skill;
      return { ...prev, skills: updated };
    });
    setSuggestedSkills((prev) => prev.filter((s) => s !== skill));
    showToast(`Added "${skill}" to skills.`);
  };

  const handleRunAtsCheck = async (customJd?: string) => {
    setAtsChecking(true);
    setShowAtsCheckerModal(true);
    try {
      const res = await fetch('/api/ai-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'ats_check',
          payload: {
            resume,
            targetJobDescription: customJd !== undefined ? customJd : targetJobDescription,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Online assistance is unavailable. Your draft has not changed.');
        return;
      }
      if (data.result) {
        setAtsReport(data.result);
        showToast(`ATS Audit Completed: ${data.result.score}% Score`);
      } else {
        showToast('Could not complete ATS check.');
      }
    } catch {
      showToast('ATS check error. Please try again.');
    } finally {
      setAtsChecking(false);
    }
  };

  // Form Handlers & PDF Engine
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const cleanName = useMemo(() => {
    return (
      (resume.fullName || 'my')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || 'candidate'
    );
  }, [resume.fullName]);

  // Direct client-side PDF file download
  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const blob = await generateAtsPdf(resume, template);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toolout_${cleanName}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Downloaded toolout_${cleanName}_resume.pdf.`);
    } catch (err) {
      console.error('PDF direct export failed:', err);
      showToast('Direct download issue. Opening print / PDF dialog...');
      handlePrint();
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Browser Print / Save as PDF Dialog
  const handlePrint = () => {
    setMobileTab('preview');
    const originalTitle = document.title;
    document.title = `toolout_${cleanName}_resume`;

    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 1500);
    }, 150);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toolout_${cleanName}_resume_backup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.fullName !== undefined) {
          setResume(parsed);
          showToast('Imported resume JSON backup.');
        } else {
          showToast('Invalid resume JSON backup file.');
        }
      } catch {
        showToast('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    if (fileImportRef.current) fileImportRef.current.value = '';
  };

  // Add/Remove Helpers
  const addExperience = () => {
    setResume((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          role: 'Software Engineer',
          company: 'Company Name',
          location: 'City, State',
          startDate: '2023',
          endDate: 'Present',
          isCurrent: true,
          bullets: [
            'Spearheaded development of critical feature...',
            'Collaborated with cross-functional team...',
          ],
        },
      ],
    }));
  };

  const removeExperience = (id: string) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
    }));
  };

  const updateExperience = (id: string, field: keyof ExperienceItem, value: any) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const addExpBullet = (expId: string) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) =>
        e.id === expId
          ? {
              ...e,
              bullets: [...e.bullets, 'New achievement bullet with measurable metric...'],
            }
          : e
      ),
    }));
  };

  const updateExpBullet = (expId: string, index: number, value: string) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => {
        if (e.id !== expId) return e;
        const newBullets = [...e.bullets];
        newBullets[index] = value;
        return { ...e, bullets: newBullets };
      }),
    }));
  };

  const removeExpBullet = (expId: string, index: number) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => {
        if (e.id !== expId) return e;
        return { ...e, bullets: e.bullets.filter((_, i) => i !== index) };
      }),
    }));
  };

  const addEducation = () => {
    setResume((prev) => ({
      ...prev,
      educations: [
        ...prev.educations,
        {
          id: `edu-${Date.now()}`,
          degree: 'Degree / Major',
          school: 'University / Institution',
          location: 'Location',
          year: '2023',
        },
      ],
    }));
  };

  const removeEducation = (id: string) => {
    setResume((prev) => ({
      ...prev,
      educations: prev.educations.filter((e) => e.id !== id),
    }));
  };

  const addProject = () => {
    setResume((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          name: 'Project Title',
          tech: 'React, Node.js, Cloud',
          link: 'github.com/username/project',
          bullets: ['Implemented core feature optimizing workflow...'],
        },
      ],
    }));
  };

  const removeProject = (id: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  // Font size scale class (minimum 12px)
  const fontClass =
    fontSize === 'compact'
      ? 'text-[12px] leading-[1.4]'
      : fontSize === 'spacious'
      ? 'text-[14px] leading-[1.6]'
      : 'text-[13px] leading-[1.5]';

  const inputStyle = {
    backgroundColor: 'var(--input)',
    color: 'var(--text)',
    borderColor: 'var(--border-soft)',
    boxShadow: '2px 2px 0 var(--border-soft)',
  };

  const inputClass =
    'w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[var(--focus)]';

  return (
    <div className="resume-root print:p-0 print:m-0 print:max-w-none print:w-full">
      {/* Printable CSS Hook for 100% clean, non-blank PDF output */}
      <style jsx global>{`
        @media print {
          @page {
            size: letter portrait;
            margin: 10mm 12mm 10mm 12mm;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            overflow: visible !important;
            height: auto !important;
            min-height: auto !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          header, footer, nav, aside, button, .site-header, .site-footer, .editorial-footer, .workspace-nav-wrap, .no-print,
          .editorial-tool-shell > div > :not([aria-label="Tool workspace"]) {
            display: none !important;
          }
          main, .resume-root, .editorial-tool-shell, .editorial-tool-shell > div,
          section[aria-label="Tool workspace"], .resume-grid, .resume-column {
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
            border: none !important;
            background: #ffffff !important;
            box-shadow: none !important;
          }
          .print-area {
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: #ffffff !important;
            color: #000000 !important;
            min-height: auto !important;
          }
        }
      `}</style>

      <ToolShell
        breadcrumbs={[
          { label: 'Career', href: '/tools' },
          { label: 'ATS Resume Builder' },
        ]}
        eyebrow="CAREER TOOL · RESUME BUILDER"
        title="Free ATS Friendly Resume Builder."
        italicTitleWord="Resume Builder."
        description="Build and export a single-column resume in your browser with local autosave and PDF export. Optional AI actions and online scans send relevant resume text to our server."
        icon={<FileText className="w-7 h-7 text-[var(--text)]" />}
        iconBgColor="var(--art-marigold)"
        processingMode="hybrid"
        trustItems={['Local editing & PDF export', 'Optional online AI audit', 'No sign-up required']}
        badges={[
          { label: 'Single-Column ATS Layouts', variant: 'success' },
          { label: 'Client-Side Vector PDF', variant: 'neutral' },
          { label: 'Local Autosave + JSON', variant: 'neutral' },
        ]}
        workspace={
          <div className="space-y-6">
            {/* Top Action Controls & 3-Step Strip */}
            <div
              className="no-print rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-4"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Primary CTA */}
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloadingPdf}
                    className="editorial-btn-primary px-5 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    title={`Directly download toolout_${cleanName}_resume.pdf`}
                  >
                    {downloadingPdf ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{downloadingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
                  </button>

                  <Link
                    href="/tools/ats-checker"
                    className="editorial-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold no-underline"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Upload &amp; Check ATS</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="editorial-btn-secondary px-3.5 py-2.5 rounded-xl font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    title="Open browser print / Save as PDF preview"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Print / Save</span>
                  </button>
                </div>

                {/* Utility More Actions Dropdown */}
                <div className="relative" ref={moreActionsRef}>
                  <button
                    type="button"
                    onClick={() => setShowMoreActions((prev) => !prev)}
                    aria-expanded={showMoreActions}
                    className="editorial-btn-secondary px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    title="More actions: Save/Load backups, Sample resume, Clear"
                  >
                    <span>More Actions</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${showMoreActions ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {showMoreActions && (
                    <div
                      className="absolute right-0 mt-2 w-56 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] p-1.5 z-50 space-y-0.5"
                      style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          handleExportJson();
                          setShowMoreActions(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-2)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Save Backup (JSON)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowMoreActions(false);
                          fileImportRef.current?.click();
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-2)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[var(--success)]" aria-hidden="true" />
                        <span>Load Backup (JSON)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setResume(DEFAULT_RESUME);
                          setShowMoreActions(false);
                          showToast('Loaded sample engineering resume.');
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-2)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[var(--warning)]" aria-hidden="true" />
                        <span>Load Sample Data</span>
                      </button>

                      <div className="h-px bg-[var(--border-soft)] my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          setShowMoreActions(false);
                          if (confirm('Clear form and start with a blank canvas?')) {
                            setResume(BLANK_RESUME);
                            showToast('Started fresh with a blank resume canvas.');
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Clear / Blank</span>
                      </button>
                    </div>
                  )}
                </div>

                <input
                  type="file"
                  ref={fileImportRef}
                  onChange={handleImportJson}
                  accept=".json"
                  className="hidden"
                />
              </div>

              {/* 3-Step Guided Workflow Strip */}
              <div
                className="p-3.5 sm:p-4 rounded-xl border border-[var(--border)] flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs"
                style={{ backgroundColor: 'var(--art-sand)' }}
              >
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-4 w-full md:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-mono font-bold flex items-center justify-center text-xs shrink-0">
                      01
                    </span>
                    <span className="text-[var(--text)] font-semibold">Fill in Your Details</span>
                  </div>
                  <span className="text-[var(--text-3)] font-bold hidden md:inline">→</span>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-mono font-bold flex items-center justify-center text-xs shrink-0">
                      02
                    </span>
                    <span className="text-[var(--text)] font-semibold">Check Live ATS Meter</span>
                  </div>
                  <span className="text-[var(--text-3)] font-bold hidden md:inline">→</span>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-mono font-bold flex items-center justify-center text-xs shrink-0">
                      03
                    </span>
                    <span className="text-[var(--text)] font-semibold">Download Vector PDF</span>
                  </div>
                </div>
                <Badge variant="success" size="sm" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                  Client-Side Vector PDF
                </Badge>
              </div>
            </div>

            {/* Template, Font Controls & Mobile Switcher */}
            <div
              className="p-4 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-4 no-print"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 w-full md:w-auto">
                {/* Template Style Selector */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-mono text-[var(--text-2)] flex items-center gap-1.5 font-semibold shrink-0">
                    <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Template:</span>
                  </span>
                  <div className="grid grid-cols-3 bg-[var(--surface-2)] border border-[var(--border-soft)] p-1 rounded-xl w-full sm:w-auto sm:flex">
                    {[
                      { id: 'ivy', label: 'Ivy Classic' },
                      { id: 'modern', label: 'Modern Tech' },
                      { id: 'minimal', label: 'Minimalist' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTemplate(t.id as 'ivy' | 'modern' | 'minimal')}
                        className={`px-2.5 sm:px-3 py-1.5 text-xs text-center rounded-lg font-semibold transition-all cursor-pointer ${
                          template === t.id
                            ? 'bg-[var(--text)] text-[var(--bg)]'
                            : 'text-[var(--text-2)] hover:text-[var(--text)]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Density Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-mono text-[var(--text-2)] font-semibold shrink-0">
                    Spacing:
                  </span>
                  <div className="grid grid-cols-3 bg-[var(--surface-2)] border border-[var(--border-soft)] p-1 rounded-xl w-full sm:w-auto sm:flex">
                    {[
                      { id: 'compact', label: 'Tight' },
                      { id: 'normal', label: 'Standard' },
                      { id: 'spacious', label: 'Spacious' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFontSize(f.id as 'compact' | 'normal' | 'spacious')}
                        className={`px-2.5 sm:px-3 py-1.5 text-xs text-center rounded-lg font-semibold transition-all cursor-pointer ${
                          fontSize === f.id
                            ? 'bg-[var(--text)] text-[var(--bg)]'
                            : 'text-[var(--text-2)] hover:text-[var(--text)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile View Toggle */}
              <div className="flex lg:hidden w-full pt-2 border-t border-[var(--border-soft)]">
                <div className="grid grid-cols-2 w-full gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileTab('edit')}
                    aria-pressed={mobileTab === 'edit'}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                      mobileTab === 'edit'
                        ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]'
                        : 'bg-[var(--surface-2)] text-[var(--text-2)] border-transparent'
                    }`}
                  >
                    Edit Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileTab('preview')}
                    aria-pressed={mobileTab === 'preview'}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                      mobileTab === 'preview'
                        ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)]'
                        : 'bg-[var(--surface-2)] text-[var(--text-2)] border-transparent'
                    }`}
                  >
                    Preview Document ({atsScore.score}%)
                  </button>
                </div>
              </div>
            </div>

            {/* Main Split Layout: Editor Form & Live Canvas Preview */}
            <div className="resume-grid grid grid-cols-1 lg:grid-cols-12 gap-8 print:block print:w-full print:m-0 print:p-0 items-start">
              {/* LEFT PANE: FORM EDITOR */}
              <div
                className={`lg:col-span-6 space-y-6 no-print print:hidden min-w-0 ${
                  mobileTab === 'preview' ? 'hidden lg:block' : 'block'
                }`}
              >
                {/* Live ATS Score Gauge Card */}
                <div
                  className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3.5"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--success)] shrink-0" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                        Live ATS Optimization Meter
                      </span>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => handleRunAtsCheck()}
                        disabled={atsChecking}
                        className="editorial-btn-primary px-3.5 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                        title="Review resume structure, keywords and writing clarity"
                      >
                        {atsChecking ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{atsChecking ? 'Analyzing ATS...' : 'Run AI ATS Deep Scan'}</span>
                      </button>
                      <span className="text-xl font-black font-mono text-[var(--success)]">
                        {atsScore.score}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2.5 rounded-full bg-[var(--surface-2)] border border-[var(--border-soft)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--success)] rounded-full transition-all duration-500"
                      style={{ width: `${atsScore.score}%` }}
                    />
                  </div>

                  {/* Micro Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                    {atsScore.checks.map((chk, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            chk.pass ? 'text-[var(--success)]' : 'text-[var(--text-3)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            chk.pass
                              ? 'text-[var(--text)] font-medium'
                              : 'text-[var(--text-3)]'
                          }
                        >
                          {chk.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 1: Contact Information */}
                <div
                  className="p-5 md:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="border-b border-[var(--border-soft)] pb-2.5 flex items-center justify-between gap-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      1. Contact &amp; Header Information
                    </h2>
                    <span className="text-xs text-[var(--text-3)] font-mono">ATS Crucial</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="rb-fullName" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        Full Legal Name *
                      </label>
                      <input
                        id="rb-fullName"
                        type="text"
                        value={resume.fullName}
                        onChange={(e) => setResume({ ...resume, fullName: e.target.value })}
                        placeholder="e.g. Sarah Jenkins"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-title" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        Professional Headline / Target Role *
                      </label>
                      <input
                        id="rb-title"
                        type="text"
                        value={resume.title}
                        onChange={(e) => setResume({ ...resume, title: e.target.value })}
                        placeholder="e.g. Senior Full Stack Engineer"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-email" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        Email Address *
                      </label>
                      <input
                        id="rb-email"
                        type="email"
                        value={resume.email}
                        onChange={(e) => setResume({ ...resume, email: e.target.value })}
                        placeholder="sarah@example.com"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-phone" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        Phone Number *
                      </label>
                      <input
                        id="rb-phone"
                        type="text"
                        value={resume.phone}
                        onChange={(e) => setResume({ ...resume, phone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-location" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        Location (City, State / Country) *
                      </label>
                      <input
                        id="rb-location"
                        type="text"
                        value={resume.location}
                        onChange={(e) => setResume({ ...resume, location: e.target.value })}
                        placeholder="San Francisco, CA"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-linkedin" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        LinkedIn URL / Handle
                      </label>
                      <input
                        id="rb-linkedin"
                        type="text"
                        value={resume.linkedin}
                        onChange={(e) => setResume({ ...resume, linkedin: e.target.value })}
                        placeholder="linkedin.com/in/username"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-website" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        Portfolio / Website
                      </label>
                      <input
                        id="rb-website"
                        type="text"
                        value={resume.website}
                        onChange={(e) => setResume({ ...resume, website: e.target.value })}
                        placeholder="https://yoursite.com"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="rb-github" className="text-xs text-[var(--text-2)] font-medium block mb-1">
                        GitHub URL
                      </label>
                      <input
                        id="rb-github"
                        type="text"
                        value={resume.github}
                        onChange={(e) => setResume({ ...resume, github: e.target.value })}
                        placeholder="github.com/username"
                        className={inputClass}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Professional Summary */}
                <div
                  className="p-5 md:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      2. Professional Summary
                    </h2>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleAiEnhanceSummary}
                        disabled={aiLoading === 'summary'}
                        className="editorial-btn-secondary px-3 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                        title="Enhance summary with ATS keywords"
                      >
                        {aiLoading === 'summary' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                        )}
                        <span>{aiLoading === 'summary' ? 'AI Optimizing...' : 'AI Enhance'}</span>
                      </button>
                      <span className="text-xs font-mono text-[var(--text-3)]">
                        {resume.summary.length} chars
                      </span>
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    value={resume.summary}
                    onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                    aria-label="Professional summary"
                    placeholder="Craft a 3-4 sentence high-impact summary highlighting years of experience, core domains, and major achievements..."
                    className="w-full p-3.5 rounded-xl border text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                    style={inputStyle}
                  />
                </div>

                {/* Section 3: Core Technical Skills */}
                <div
                  className="p-5 md:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      3. Core Competencies &amp; Technical Skills
                    </h2>
                    <button
                      type="button"
                      onClick={handleAiSuggestSkills}
                      disabled={aiLoading === 'skills'}
                      className="editorial-btn-secondary px-3 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      title="Suggest missing skills matching your role"
                    >
                      {aiLoading === 'skills' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Zap className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                      )}
                      <span>{aiLoading === 'skills' ? 'Analyzing ATS...' : 'AI Suggest Keywords'}</span>
                    </button>
                  </div>

                  {/* Suggested Skill Chips */}
                  {suggestedSkills.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)] space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[var(--text)] font-semibold">
                          Click to add ATS skills for &ldquo;{resume.title || 'your role'}&rdquo;:
                        </span>
                        <button
                          type="button"
                          onClick={() => setSuggestedSkills([])}
                          className="theme-link text-xs bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestedSkills.map((skill, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => handleAddSkill(skill)}
                            className="px-2.5 py-1 rounded-lg bg-[var(--surface)] hover:bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border-soft)] text-xs font-mono inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                            <span>{skill}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={3}
                    value={resume.skills}
                    onChange={(e) => setResume({ ...resume, skills: e.target.value })}
                    aria-label="Core competencies and technical skills"
                    placeholder="e.g. TypeScript, React, Next.js, Node.js, PostgreSQL, Docker, AWS, System Design, Git..."
                    className="w-full p-3.5 rounded-xl border text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                    style={inputStyle}
                  />
                </div>

                {/* Section 4: Work Experience */}
                <div
                  className="p-5 md:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-4"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      4. Professional Work Experience ({resume.experiences.length})
                    </h2>
                    <button
                      type="button"
                      onClick={addExperience}
                      className="theme-link inline-flex items-center gap-1 text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Position</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {resume.experiences.map((exp, idx) => (
                      <div
                        key={exp.id}
                        className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[var(--text)]">
                            Position #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeExperience(exp.id)}
                            className="text-[var(--text-3)] hover:text-[var(--danger)] p-1 transition-colors cursor-pointer bg-transparent border-0"
                            title="Delete this role"
                            aria-label={`Delete position ${idx + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div>
                            <label className="text-[var(--text-2)] font-medium block mb-1">
                              Job Title
                            </label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => updateExperience(exp.id, 'role', e.target.value)}
                              className={inputClass}
                              style={inputStyle}
                            />
                          </div>
                          <div>
                            <label className="text-[var(--text-2)] font-medium block mb-1">
                              Company Name
                            </label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                              className={inputClass}
                              style={inputStyle}
                            />
                          </div>
                          <div>
                            <label className="text-[var(--text-2)] font-medium block mb-1">
                              Dates (Start – End)
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={exp.startDate}
                                onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                                placeholder="2022"
                                className={inputClass}
                                style={inputStyle}
                              />
                              <span className="text-[var(--text-3)]">–</span>
                              <input
                                type="text"
                                value={exp.endDate}
                                onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                                placeholder="Present"
                                className={inputClass}
                                style={inputStyle}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-[var(--text-2)] font-medium block mb-1">
                              Location
                            </label>
                            <input
                              type="text"
                              value={exp.location}
                              onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                              placeholder="San Francisco, CA"
                              className={inputClass}
                              style={inputStyle}
                            />
                          </div>
                        </div>

                        {/* Bullet Points */}
                        <div className="space-y-2.5 pt-2 border-t border-[var(--border-soft)]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-mono text-[var(--text-2)] uppercase tracking-wider">
                              Achievement Bullets (Action Verbs &amp; Metrics)
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAiGenerateBullets(exp.id)}
                              disabled={aiLoading === `gen-bullets-${exp.id}`}
                              className="theme-link text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50 bg-transparent border-0 p-0 cursor-pointer"
                              title="AI generate role-specific achievement bullets"
                            >
                              {aiLoading === `gen-bullets-${exp.id}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>
                                {aiLoading === `gen-bullets-${exp.id}`
                                  ? 'Generating...'
                                  : 'AI Generate Bullets'}
                              </span>
                            </button>
                          </div>

                          {exp.bullets.map((b, bIdx) => (
                            <div key={bIdx} className="flex items-start gap-2">
                              <span className="text-[var(--text-3)] mt-2 text-xs">•</span>
                              <textarea
                                rows={2}
                                value={b}
                                onChange={(e) => updateExpBullet(exp.id, bIdx, e.target.value)}
                                aria-label={`Bullet ${bIdx + 1} for ${exp.role || 'position'}`}
                                className="flex-1 p-2.5 rounded-xl border text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                                style={inputStyle}
                              />
                              <div className="flex flex-col gap-1 mt-0.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleAiEnhanceBullet(exp.id, bIdx)}
                                  disabled={aiLoading === `bullet-${exp.id}-${bIdx}`}
                                  className="editorial-btn-secondary px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                                  title="Rewrite bullet with Google XYZ formula (Action Verb + Metric + Method)"
                                >
                                  {aiLoading === `bullet-${exp.id}-${bIdx}` ? (
                                    <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <Wand2 className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                                  )}
                                  <span className="hidden sm:inline">XYZ Rewrite</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeExpBullet(exp.id, bIdx)}
                                  className="text-[var(--text-3)] hover:text-[var(--danger)] p-1 self-center cursor-pointer bg-transparent border-0"
                                  title="Remove bullet"
                                  aria-label={`Remove bullet ${bIdx + 1}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}

                          <button
                            type="button"
                            onClick={() => addExpBullet(exp.id)}
                            className="theme-link text-xs font-semibold inline-flex items-center gap-1 pt-1 bg-transparent border-0 p-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add Achievement Bullet</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 5: Education */}
                <div
                  className="p-5 md:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      5. Education &amp; Academic Background
                    </h2>
                    <button
                      type="button"
                      onClick={addEducation}
                      className="theme-link inline-flex items-center gap-1 text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Education</span>
                    </button>
                  </div>

                  {resume.educations.map((edu) => (
                    <div
                      key={edu.id}
                      className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-2.5"
                    >
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeEducation(edu.id)}
                          className="text-[var(--text-3)] hover:text-[var(--danger)] bg-transparent border-0 p-1 cursor-pointer"
                          aria-label="Remove education item"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              educations: resume.educations.map((ed) =>
                                ed.id === edu.id ? { ...ed, degree: e.target.value } : ed
                              ),
                            })
                          }
                          placeholder="B.S. in Computer Science"
                          className={inputClass}
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={edu.school}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              educations: resume.educations.map((ed) =>
                                ed.id === edu.id ? { ...ed, school: e.target.value } : ed
                              ),
                            })
                          }
                          placeholder="University of California, Berkeley"
                          className={inputClass}
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={edu.year}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              educations: resume.educations.map((ed) =>
                                ed.id === edu.id ? { ...ed, year: e.target.value } : ed
                              ),
                            })
                          }
                          placeholder="Graduation Year (e.g. 2020)"
                          className={inputClass}
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={edu.gpa || ''}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              educations: resume.educations.map((ed) =>
                                ed.id === edu.id ? { ...ed, gpa: e.target.value } : ed
                              ),
                            })
                          }
                          placeholder="Honors / GPA (optional)"
                          className={inputClass}
                          style={inputStyle}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Section 6: Key Projects */}
                <div
                  className="p-5 md:p-6 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] space-y-3"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                      6. Notable Projects (Optional)
                    </h2>
                    <button
                      type="button"
                      onClick={addProject}
                      className="theme-link inline-flex items-center gap-1 text-xs font-semibold bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Project</span>
                    </button>
                  </div>

                  {resume.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-2.5"
                    >
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeProject(proj.id)}
                          className="text-[var(--text-3)] hover:text-[var(--danger)] bg-transparent border-0 p-1 cursor-pointer"
                          aria-label="Remove project item"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              projects: resume.projects.map((p) =>
                                p.id === proj.id ? { ...p, name: e.target.value } : p
                              ),
                            })
                          }
                          placeholder="Project Name"
                          className={inputClass}
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={proj.tech}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              projects: resume.projects.map((p) =>
                                p.id === proj.id ? { ...p, tech: e.target.value } : p
                              ),
                            })
                          }
                          placeholder="Technologies (e.g. React, Node, AWS)"
                          className={inputClass}
                          style={inputStyle}
                        />
                      </div>
                      {proj.bullets.map((b, bIdx) => (
                        <textarea
                          key={bIdx}
                          rows={2}
                          value={b}
                          onChange={(e) =>
                            setResume({
                              ...resume,
                              projects: resume.projects.map((p) => {
                                if (p.id !== proj.id) return p;
                                const nb = [...p.bullets];
                                nb[bIdx] = e.target.value;
                                return { ...p, bullets: nb };
                              }),
                            })
                          }
                          placeholder="Project impact & architecture..."
                          className="w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                          style={inputStyle}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <PrivacyNote
                    runsInBrowser={false}
                    customText="Your resume draft saves locally in your browser. Optional AI rewrite and ATS audit buttons send relevant text to ToolOut's server."
                  />
                  <div className="px-1 text-xs text-[var(--text-2)]">
                    Read our{' '}
                    <Link href="/privacy" className="theme-link">
                      Privacy details
                    </Link>{' '}
                    before using optional online AI actions.
                  </div>
                </div>
              </div>

              {/* RIGHT PANE: LIVE RESUME CANVAS PREVIEW (PRINTS EXACTLY AS SHOWN) */}
              <div
                className={`resume-column lg:col-span-6 space-y-4 print:block print:w-full print:m-0 print:p-0 min-w-0 ${
                  mobileTab === 'edit' ? 'hidden lg:block' : 'block'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 no-print px-1">
                  <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-2)] flex items-center gap-1.5 font-semibold">
                    <Eye className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Live ATS Document Preview</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={downloadingPdf}
                      className="theme-link text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50 bg-transparent border-0 p-0 cursor-pointer"
                      title={`Direct download toolout_${cleanName}_resume.pdf`}
                    >
                      {downloadingPdf ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{downloadingPdf ? 'Exporting...' : 'Download PDF'}</span>
                    </button>
                    <span className="text-[var(--text-3)]">•</span>
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="theme-link text-xs font-bold inline-flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
                      title="Print or Save via Browser"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Print / Save</span>
                    </button>
                  </div>
                </div>

                {/* The Actual White Paper Document Sheet */}
                <div
                  className="w-full max-w-full overflow-x-auto no-scrollbar rounded-2xl border-[1.5px] border-[var(--border)]"
                  style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
                >
                  <div
                    ref={printAreaRef}
                    className={`print-area w-full p-6 sm:p-8 md:p-10 transition-all duration-300 min-w-[280px] ${fontClass} ${
                      template === 'ivy' ? 'font-serif' : 'font-sans'
                    }`}
                    style={{
                      minHeight: '800px',
                      backgroundColor: '#FFFFFF',
                      color: '#17140F',
                    }}
                  >
                    {/* Header / Contact Info */}
                    <div
                      className={`${template === 'modern' ? 'text-left' : 'text-center'} mb-5`}
                    >
                      <h2
                        className="text-2xl sm:text-3xl font-bold tracking-tight uppercase mb-1"
                        style={{ color: '#030712' }}
                      >
                        {resume.fullName || 'Your Full Name'}
                      </h2>
                      {resume.title && (
                        <div
                          className="text-sm font-semibold tracking-wide mb-2"
                          style={{ color: '#374151' }}
                        >
                          {resume.title}
                        </div>
                      )}

                      {/* Contact Links Row */}
                      <div
                        className={`flex flex-wrap items-center ${
                          template === 'modern' ? 'justify-start' : 'justify-center'
                        } gap-x-3 gap-y-1 text-xs font-sans`}
                        style={{ color: '#4B5563' }}
                      >
                        {resume.phone && <span>{resume.phone}</span>}
                        {resume.phone && resume.email && <span>•</span>}
                        {resume.email && <span>{resume.email}</span>}
                        {resume.location && <span>•</span>}
                        {resume.location && <span>{resume.location}</span>}
                        {resume.linkedin && <span>•</span>}
                        {resume.linkedin && <span>{resume.linkedin}</span>}
                        {resume.github && <span>•</span>}
                        {resume.github && <span>{resume.github}</span>}
                      </div>
                    </div>

                    <hr className="my-4" style={{ borderColor: '#9CA3AF' }} />

                    {/* Summary Section */}
                    {resume.summary && (
                      <div className="mb-5">
                        <h2
                          className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 font-sans"
                          style={{ color: '#111827', borderColor: '#D1D5DB' }}
                        >
                          Professional Summary
                        </h2>
                        <p className="text-justify leading-relaxed" style={{ color: '#1F2937' }}>
                          {resume.summary}
                        </p>
                      </div>
                    )}

                    {/* Skills Section */}
                    {resume.skills && (
                      <div className="mb-5">
                        <h2
                          className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 font-sans"
                          style={{ color: '#111827', borderColor: '#D1D5DB' }}
                        >
                          Technical Skills &amp; Core Competencies
                        </h2>
                        <p className="leading-relaxed font-sans text-xs" style={{ color: '#1F2937' }}>
                          {resume.skills}
                        </p>
                      </div>
                    )}

                    {/* Work Experience Section */}
                    {resume.experiences.length > 0 && (
                      <div className="mb-5">
                        <h2
                          className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-3 font-sans"
                          style={{ color: '#111827', borderColor: '#D1D5DB' }}
                        >
                          Work Experience
                        </h2>

                        <div className="space-y-4">
                          {resume.experiences.map((exp) => (
                            <div key={exp.id} className="space-y-1.5">
                              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between font-sans">
                                <div className="font-bold text-sm" style={{ color: '#030712' }}>
                                  {exp.role}{' '}
                                  <span className="font-normal" style={{ color: '#374151' }}>
                                    | {exp.company}
                                  </span>
                                </div>
                                <div className="text-xs font-medium" style={{ color: '#4B5563' }}>
                                  {exp.startDate} – {exp.endDate}{' '}
                                  {exp.location ? `| ${exp.location}` : ''}
                                </div>
                              </div>

                              <ul className="list-disc pl-5 space-y-1" style={{ color: '#1F2937' }}>
                                {exp.bullets.filter(Boolean).map((b, i) => (
                                  <li key={i} className="leading-snug">
                                    {b}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Projects Section */}
                    {resume.projects.length > 0 && (
                      <div className="mb-5">
                        <h2
                          className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-3 font-sans"
                          style={{ color: '#111827', borderColor: '#D1D5DB' }}
                        >
                          Key Projects &amp; Software
                        </h2>

                        <div className="space-y-3">
                          {resume.projects.map((proj) => (
                            <div key={proj.id} className="space-y-1">
                              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between font-sans">
                                <div className="font-bold text-sm" style={{ color: '#030712' }}>
                                  {proj.name}{' '}
                                  {proj.tech ? (
                                    <span className="font-normal text-xs" style={{ color: '#4B5563' }}>
                                      ({proj.tech})
                                    </span>
                                  ) : null}
                                </div>
                                {proj.link && (
                                  <div className="text-xs font-mono" style={{ color: '#4B5563' }}>
                                    {proj.link}
                                  </div>
                                )}
                              </div>
                              <ul className="list-disc pl-5 space-y-0.5" style={{ color: '#1F2937' }}>
                                {proj.bullets.filter(Boolean).map((b, i) => (
                                  <li key={i} className="leading-snug">
                                    {b}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Education Section */}
                    {resume.educations.length > 0 && (
                      <div className="mb-5">
                        <h2
                          className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 font-sans"
                          style={{ color: '#111827', borderColor: '#D1D5DB' }}
                        >
                          Education
                        </h2>

                        <div className="space-y-2">
                          {resume.educations.map((edu) => (
                            <div
                              key={edu.id}
                              className="flex flex-col sm:flex-row sm:items-baseline justify-between font-sans"
                            >
                              <div>
                                <div className="font-bold text-xs sm:text-sm" style={{ color: '#030712' }}>
                                  {edu.degree}
                                </div>
                                <div className="text-xs" style={{ color: '#374151' }}>
                                  {edu.school} {edu.gpa ? `• ${edu.gpa}` : ''}
                                </div>
                              </div>
                              <div className="text-xs" style={{ color: '#4B5563' }}>
                                {edu.year} {edu.location ? `| ${edu.location}` : ''}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Certifications Section */}
                    {resume.certifications.length > 0 && (
                      <div className="mb-4">
                        <h2
                          className="text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2 font-sans"
                          style={{ color: '#111827', borderColor: '#D1D5DB' }}
                        >
                          Certifications &amp; Credentials
                        </h2>
                        <ul className="list-disc pl-5 space-y-0.5 text-xs font-sans" style={{ color: '#1F2937' }}>
                          {resume.certifications.map((cert, i) => (
                            <li key={i}>{cert}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tips Card below preview */}
                <div
                  className="p-4 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-xs text-[var(--text-2)] space-y-1.5 no-print"
                  style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
                >
                  <div className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                    <span>Review the exported document:</span>
                  </div>
                  <p className="leading-relaxed">
                    This template uses a single column and standard section headings. Check that the exported PDF has selectable text, the expected reading order, and all your details; parser behavior varies by employer.
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Notification Toast (Solid Warm Editorial, zero backdrop-blur) */}
            {aiToast && (
              <div
                role="status"
                aria-live="polite"
                className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] text-[var(--text)] text-xs font-semibold flex items-center gap-2.5 no-print"
                style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                <span>{aiToast}</span>
              </div>
            )}

            {/* AI ATS RESUME AUDIT & SCANNER MODAL */}
            {showAtsCheckerModal && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="AI ATS Resume Audit and Scanner"
                className="fixed inset-0 z-50 bg-[var(--bg)]/90 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto no-print"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setShowAtsCheckerModal(false);
                }}
              >
                <div
                  className="relative w-full max-w-3xl bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-2xl p-5 sm:p-7 space-y-6 my-auto max-h-[90vh] overflow-y-auto"
                  style={{ boxShadow: '8px 8px 0 var(--shadow-hard)' }}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] pb-4">
                    <div>
                      <Badge variant="success" size="sm" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                        ToolOut Resume Review
                      </Badge>
                      <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text)] flex items-center gap-2">
                        <Bot className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                        <span>AI ATS Resume Audit &amp; Scanner</span>
                      </h2>
                      <p className="text-xs text-[var(--text-2)] mt-1">
                        Review aid for resume structure and wording. This is not an employer ATS result or an interview prediction.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAtsCheckerModal(false)}
                      className="p-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] text-[var(--text-2)] hover:text-[var(--text)] hover:border-[var(--border)] transition-colors cursor-pointer"
                      aria-label="Close ATS Checker"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Loading State */}
                  {atsChecking && (
                    <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                      <div className="w-16 h-16 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-[var(--accent)] animate-spin" aria-hidden="true" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-[var(--text)]">
                          Auditing Resume Against ATS Rules...
                        </h3>
                        <p className="text-xs text-[var(--text-2)] max-w-sm mx-auto leading-relaxed">
                          Checking Google XYZ impact metrics, industry keywords, single-column parsing tokens, and readability.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Results Display */}
                  {!atsChecking && atsReport && (
                    <div className="space-y-6">
                      {/* Hero ATS Score Banner */}
                      <div className="p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border-soft)] flex flex-col sm:flex-row items-center justify-between gap-5">
                        <div className="flex items-center gap-4 text-center sm:text-left">
                          <div
                            className="w-20 h-20 shrink-0 rounded-2xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] flex flex-col items-center justify-center"
                            style={{ boxShadow: '3px 3px 0 var(--shadow-hard)' }}
                          >
                            <span className="text-2xl font-black font-mono text-[var(--text)]">
                              {atsReport.score}%
                            </span>
                            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                              Score
                            </span>
                          </div>
                          <div>
                            <Badge
                              variant={
                                atsReport.score >= 85
                                  ? 'success'
                                  : atsReport.score >= 70
                                  ? 'accent'
                                  : 'warning'
                              }
                              size="sm"
                              icon={<Award className="w-3.5 h-3.5" />}
                            >
                              {atsReport.rating}
                            </Badge>
                            <p className="text-xs text-[var(--text-2)] mt-2 leading-relaxed">
                              {atsReport.summary}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRunAtsCheck()}
                          disabled={atsChecking}
                          className="editorial-btn-secondary shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Re-Audit</span>
                        </button>
                      </div>

                      {/* Sub-Metric 4-Card Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-center">
                          <span className="text-xs font-bold uppercase text-[var(--text-2)] block">
                            Keywords
                          </span>
                          <span className="text-lg font-bold text-[var(--accent)] font-mono mt-0.5 block">
                            {atsReport.breakdown.keywords.score}%
                          </span>
                          <span className="text-xs text-[var(--text-3)]">
                            {atsReport.breakdown.keywords.found.length} detected
                          </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-center">
                          <span className="text-xs font-bold uppercase text-[var(--text-2)] block">
                            Impact
                          </span>
                          <span className="text-lg font-bold text-[var(--success)] font-mono mt-0.5 block">
                            {atsReport.breakdown.impact.score}%
                          </span>
                          <span className="text-xs text-[var(--text-3)]">Google XYZ scale</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-center">
                          <span className="text-xs font-bold uppercase text-[var(--text-2)] block">
                            Action Verbs
                          </span>
                          <span className="text-lg font-bold text-[var(--warning)] font-mono mt-0.5 block">
                            {atsReport.breakdown.actionVerbs.score}%
                          </span>
                          <span className="text-xs text-[var(--text-3)]">
                            {atsReport.breakdown.actionVerbs.strong.length} strong verbs
                          </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] text-center">
                          <span className="text-xs font-bold uppercase text-[var(--text-2)] block">
                            ATS Layout
                          </span>
                          <span className="text-lg font-bold text-[var(--text)] font-mono mt-0.5 block">
                            {atsReport.breakdown.formatting.score}%
                          </span>
                          <span className="text-xs text-[var(--text-3)]">1-col format</span>
                        </div>
                      </div>

                      {/* Optional Target Job Description Matcher Bar */}
                      <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setShowJdInput(!showJdInput)}
                            className="text-xs font-bold text-[var(--text)] hover:text-[var(--accent)] flex items-center gap-1.5 transition-colors bg-transparent border-0 p-0 cursor-pointer"
                          >
                            <Target className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                            <span>
                              {showJdInput
                                ? 'Hide Job Description Matcher'
                                : 'Match Against Specific Job Description (Optional)'}
                            </span>
                          </button>
                          <span className="text-xs font-mono text-[var(--text-3)]">
                            Find JD Missing Keywords
                          </span>
                        </div>

                        {showJdInput && (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={3}
                              value={targetJobDescription}
                              onChange={(e) => setTargetJobDescription(e.target.value)}
                              placeholder="Paste the job posting requirements or job description text here to scan for missing keywords..."
                              className="w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[var(--focus)]"
                              style={inputStyle}
                            />
                            <button
                              type="button"
                              onClick={() => handleRunAtsCheck(targetJobDescription)}
                              disabled={atsChecking || !targetJobDescription.trim()}
                              className="editorial-btn-primary px-3.5 py-2 rounded-xl font-semibold text-xs disabled:opacity-50 cursor-pointer"
                            >
                              Run Job Match Scan
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Audit Tabs */}
                      <div className="space-y-4">
                        <div className="flex flex-wrap border-b border-[var(--border-soft)] gap-2 pb-2 text-xs font-semibold">
                          {[
                            { id: 'overview', label: 'Overview & Strengths' },
                            {
                              id: 'keywords',
                              label: `Missing Keywords (${atsReport.breakdown.keywords.missing.length})`,
                            },
                            { id: 'impact', label: 'Metrics & Impact' },
                            {
                              id: 'fixes',
                              label: `Critical Fixes (${atsReport.criticalIssues.length})`,
                            },
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setAuditTab(t.id as typeof auditTab)}
                              className={`px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                                auditTab === t.id
                                  ? 'bg-[var(--accent)] text-[var(--accent-text-on)] border-[var(--border)] font-bold'
                                  : 'bg-[var(--surface-2)] text-[var(--text-2)] border-transparent hover:text-[var(--text)]'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {auditTab === 'overview' && (
                          <div className="space-y-4 text-xs">
                            <div>
                              <h4 className="font-bold text-[var(--text)] mb-2 flex items-center gap-1.5">
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-[var(--success)]"
                                  aria-hidden="true"
                                />
                                <span>Parser Strengths Detected</span>
                              </h4>
                              <ul className="space-y-1.5 pl-2 text-[var(--text-2)]">
                                {atsReport.strengths.map((s, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-[var(--success)] font-bold">•</span>
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="pt-3 border-t border-[var(--border-soft)]">
                              <h4 className="font-bold text-[var(--text)] mb-2 flex items-center gap-1.5">
                                <TrendingUp
                                  className="w-3.5 h-3.5 text-[var(--accent)]"
                                  aria-hidden="true"
                                />
                                <span>High-Impact Recommendations</span>
                              </h4>
                              <ul className="space-y-1.5 pl-2 text-[var(--text-2)]">
                                {atsReport.improvements.map((imp, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-[var(--accent)] font-bold">→</span>
                                    <span>{imp}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}

                        {auditTab === 'keywords' && (
                          <div className="space-y-3.5 text-xs">
                            <p className="text-[var(--text-2)]">
                              Click any suggested skill chip below to add it to your resume skills list:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {atsReport.breakdown.keywords.missing.map((kw, kIdx) => (
                                <button
                                  key={kIdx}
                                  type="button"
                                  onClick={() => handleAddSkill(kw)}
                                  className="px-3 py-1.5 rounded-xl bg-[var(--success-soft)] border border-[var(--success)] text-[var(--text)] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                                  title={`Click to add "${kw}" to your skills`}
                                >
                                  <Plus
                                    className="w-3 h-3 text-[var(--success)]"
                                    aria-hidden="true"
                                  />
                                  <span>{kw}</span>
                                </button>
                              ))}
                            </div>

                            <div className="pt-3 border-t border-[var(--border-soft)]">
                              <span className="font-bold text-[var(--text)] block mb-2">
                                Already Detected Keywords in Your Resume:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {atsReport.breakdown.keywords.found.map((fKw, fIdx) => (
                                  <span
                                    key={fIdx}
                                    className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border-soft)] text-[var(--text)] font-mono text-xs"
                                  >
                                    ✓ {fKw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {auditTab === 'impact' && (
                          <div className="space-y-3 text-xs">
                            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-soft)]">
                              <span className="font-bold text-[var(--text)] block mb-1">
                                Impact Analysis:
                              </span>
                              <p className="text-[var(--text-2)]">
                                {atsReport.breakdown.impact.feedback}
                              </p>
                            </div>

                            {atsReport.breakdown.impact.bulletsNeedingMetrics &&
                              atsReport.breakdown.impact.bulletsNeedingMetrics.length > 0 && (
                                <div className="space-y-2">
                                  <span className="font-bold text-[var(--warning)] flex items-center gap-1.5">
                                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Bullets Lacking Measurable Metrics (% or $):</span>
                                  </span>
                                  {atsReport.breakdown.impact.bulletsNeedingMetrics.map((b, bIdx) => (
                                    <div
                                      key={bIdx}
                                      className="p-3 rounded-xl bg-[var(--warning-soft)] border border-[var(--warning)] text-[var(--text)] italic"
                                    >
                                      &ldquo;{b}&rdquo;
                                    </div>
                                  ))}
                                  <p className="text-xs text-[var(--text-2)]">
                                    Tip: Use the &ldquo;XYZ Rewrite&rdquo; button next to any experience bullet in the form editor to add verified metrics.
                                  </p>
                                </div>
                              )}
                          </div>
                        )}

                        {auditTab === 'fixes' && (
                          <div className="space-y-3 text-xs">
                            {atsReport.criticalIssues.length > 0 ? (
                              <div className="space-y-2">
                                <span className="font-bold text-[var(--danger)] flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Items Requiring Attention:</span>
                                </span>
                                {atsReport.criticalIssues.map((issue, iIdx) => (
                                  <div
                                    key={iIdx}
                                    className="p-3 rounded-xl bg-[var(--danger-soft)] border border-[var(--danger)] text-[var(--text)] font-medium flex items-start gap-2"
                                  >
                                    <AlertTriangle
                                      className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5"
                                      aria-hidden="true"
                                    />
                                    <span>{issue}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-4 rounded-xl bg-[var(--success-soft)] border border-[var(--success)] text-[var(--text)] font-medium flex items-center gap-2">
                                <CheckCircle2
                                  className="w-4 h-4 text-[var(--success)] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>
                                  No critical blocking issues found! Your resume passes the high-priority ATS checklist.
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Modal Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-4">
                    <span className="text-xs text-[var(--text-2)] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[var(--success)]" aria-hidden="true" />
                      <span>Online resume analysis</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAtsCheckerModal(false)}
                      className="editorial-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Close &amp; Continue Editing
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        }
        whyUseTitle="Prepare a Resume You Can Verify"
        whyUseIntro="Replace the example details with your own work, education, and contact information. Keep role titles and dates consistent, watch the live preview update as you edit, and check every exported PDF page before submitting."
        whyUseFeatures={[
          {
            title: 'Single-Column ATS Layouts',
            description:
              'Switch between Ivy Classic, Modern Tech, and Minimalist single-column templates engineered for clean reading order and selectable PDF text.',
          },
          {
            title: 'Local Draft Autosave & JSON Backups',
            description:
              'Edits autosave to your browser local storage, and you can export or import a JSON backup copy whenever switching devices.',
          },
          {
            title: 'Live ATS Meter & Optional AI Polish',
            description:
              'Track contact completeness, action verbs, and metrics locally—with optional online AI bullet rewrites and job-description scans.',
          },
        ]}
        idealWorkflowsTitle="Ideal Resume Building Workflows"
        workflowsTone="sage"
        idealWorkflows={[
          {
            title: 'Engineering & Product Applications',
            description:
              'Structure crisp achievement bullets with measurable impact metrics and export a clean single-column vector PDF.',
          },
          {
            title: 'Role-Specific Tailoring',
            description:
              'Load your saved JSON draft, check keyword coverage against a live job posting, and download a tailored PDF copy.',
          },
          {
            title: 'Final Export Verification',
            description:
              'Inspect the exported PDF for selectable text, accurate dates, and balanced spacing before uploading to employer portals.',
          },
        ]}
        faqs={[
          {
            question: 'How is my resume draft saved across sessions?',
            answer:
              'Your draft is saved locally in your browser. Download a JSON backup from "More Actions" to keep an editable copy when changing devices or clearing browser data. The PDF is your shareable document; the backup is for reopening the editable draft.',
          },
          {
            question: 'How does the optional AI assistance work?',
            answer: (
              <span>
                AI actions and the resume scan send relevant resume fields to ToolOut&apos;s server and may send them to OpenRouter and its model provider. Review generated text before using it, keep only skills you possess, and replace suggested placeholders with verified facts. Read our{' '}
                <Link href="/privacy" className="theme-link">
                  privacy policy
                </Link>{' '}
                before requesting online analysis.
              </span>
            ),
          },
          {
            question: 'What does the live ATS score and deep scan mean?',
            answer: (
              <span>
                The checklist and online score are editing aids. ToolOut has not validated a parser pass rate with Workday, Greenhouse, Taleo, or Lever. Employers have different requirements; a score does not predict selection. For an existing resume file, try the{' '}
                <Link href="/tools/ats-checker" className="theme-link">
                  resume checker
                </Link>
                .
              </span>
            ),
          },
        ]}
        relatedToolIds={['ats-checker', 'recruiter-matcher', 'biodata-maker']}
      />
    </div>
  );
}
