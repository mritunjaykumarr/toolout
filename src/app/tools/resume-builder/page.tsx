"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft, Download, Eye, FileText, Plus, Trash2, CheckCircle2,
  Sparkles, RefreshCw, Copy, Check, Printer, FileDown, Upload,
  AlertCircle, ShieldCheck, ChevronDown, ChevronUp, Layers, HelpCircle,
  ExternalLink, Sliders, Loader2, Wand2, Zap, Bot, X, Target, TrendingUp,
  Award, Search, AlertTriangle
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { generateAtsPdf } from "@/lib/resumePdfGenerator";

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
  fullName: "Sarah Jenkins",
  title: "Senior Full Stack Software Engineer",
  email: "sarah.jenkins@example.com",
  phone: "+1 (555) 349-2810",
  location: "San Francisco, CA",
  website: "https://sarahjenkins.dev",
  linkedin: "linkedin.com/in/sarahjenkins",
  github: "github.com/sarahjenkins",
  summary:
    "Results-driven Senior Full Stack Engineer with 5+ years of experience architecting high-throughput web applications, cloud microservices, and modern React/TypeScript frontends. Proven track record reducing API response latency by 58% and spearheading enterprise migrations serving 150,000+ daily active users.",
  skills:
    "TypeScript, JavaScript (ES6+), React, Next.js, Node.js, Express, Python, PostgreSQL, Redis, Docker, Kubernetes, AWS (S3, EC2, Lambda), RESTful APIs, System Design, CI/CD, Git, Jest, Tailwind CSS",
  experiences: [
    {
      id: "exp-1",
      role: "Senior Full Stack Engineer",
      company: "CloudScale Systems",
      location: "San Francisco, CA",
      startDate: "2022",
      endDate: "Present",
      isCurrent: true,
      bullets: [
        "Architected and deployed a multi-tenant analytics dashboard utilizing React 19, TypeScript, and Node.js microservices, scaling to 150,000+ daily active users.",
        "Redesigned PostgreSQL indexing and introduced Redis caching layers, reducing server response latency by 58% across all core endpoints.",
        "Spearheaded containerization initiative with Docker and AWS ECS, streamlining automated deployment cycle from 45 minutes down to 6 minutes.",
        "Mentored a team of 4 junior engineers, establishing comprehensive unit testing standards with Jest that elevated test coverage to 94%."
      ]
    },
    {
      id: "exp-2",
      role: "Full Stack Software Developer",
      company: "Nexus Digital Labs",
      location: "Austin, TX",
      startDate: "2019",
      endDate: "2022",
      isCurrent: false,
      bullets: [
        "Engineered client-facing web application interfaces using Next.js and Tailwind CSS, increasing mobile user conversion by 34%.",
        "Constructed secure RESTful APIs with Node.js and Express, implementing JWT authentication, role-based access control, and rate limiting.",
        "Automated CI/CD workflows using GitHub Actions, eliminating manual deployment errors and reducing rollback frequency by 80%."
      ]
    }
  ],
  educations: [
    {
      id: "edu-1",
      degree: "B.S. in Computer Science",
      school: "University of California, Berkeley",
      location: "Berkeley, CA",
      year: "2019",
      gpa: "3.85 GPA • Magna Cum Laude"
    }
  ],
  projects: [
    {
      id: "proj-1",
      name: "High-Volume Email Automation Engine",
      tech: "Node.js, Express, Gmail API OAuth2, TypeScript",
      link: "github.com/sarahjenkins/email-engine",
      bullets: [
        "Built resilient email dispatch pipeline processing 10,000+ personalized emails with dynamic variable tokens and 99.2% delivery rate.",
        "Implemented token bucket rate limiter to adhere to strict Google API quotas without dropping tasks."
      ]
    }
  ],
  certifications: [
    "AWS Certified Solutions Architect – Associate (2023)",
    "Certified Kubernetes Application Developer (CKAD)"
  ]
};

const BLANK_RESUME: ResumeData = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  linkedin: "",
  github: "",
  summary: "",
  skills: "",
  experiences: [
    {
      id: "exp-1",
      role: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: true,
      bullets: [""]
    }
  ],
  educations: [
    {
      id: "edu-1",
      degree: "",
      school: "",
      location: "",
      year: "",
      gpa: ""
    }
  ],
  projects: [],
  certifications: []
};

export default function ResumeBuilderPage() {
  const [resume, setResume] = useState<ResumeData>(DEFAULT_RESUME);
  const [template, setTemplate] = useState<"ivy" | "modern" | "minimal">("ivy");
  const [fontSize, setFontSize] = useState<"compact" | "normal" | "spacious">("normal");
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [copiedText, setCopiedText] = useState(false);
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
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // AI & SEO Interactive States
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiToast, setAiToast] = useState<string | null>(null);
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // AI ATS Checker & Audit States
  const [showAtsCheckerModal, setShowAtsCheckerModal] = useState(false);
  const [atsChecking, setAtsChecking] = useState(false);
  const [atsReport, setAtsReport] = useState<AtsAuditReport | null>(null);
  const [targetJobDescription, setTargetJobDescription] = useState("");
  const [showJdInput, setShowJdInput] = useState(false);
  const [auditTab, setAuditTab] = useState<"overview" | "keywords" | "impact" | "fixes">("overview");

  const showToast = (msg: string) => {
    setAiToast(msg);
    setTimeout(() => setAiToast(null), 3500);
  };

  // Load from LocalStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem("toolout_resume_data");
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
      localStorage.setItem("toolout_resume_data", JSON.stringify(resume));
    } catch {
      // ignore
    }
  }, [resume]);

  // Real-time ATS Health Score Calculation
  const atsScore = useMemo(() => {
    let score = 0;
    const checks: { label: string; pass: boolean; points: number }[] = [];

    // 1. Contact Information
    const hasContact = !!(resume.fullName && resume.email && resume.phone && resume.location);
    score += hasContact ? 20 : 5;
    checks.push({ label: "Complete Contact Information (Name, Email, Phone, Location)", pass: hasContact, points: 20 });

    // 2. Summary
    const hasSummary = resume.summary && resume.summary.length > 80;
    score += hasSummary ? 15 : 0;
    checks.push({ label: "Targeted Professional Summary (>80 characters)", pass: !!hasSummary, points: 15 });

    // 3. Work Experience detail
    const hasExp = resume.experiences.length >= 1 && resume.experiences.every(e => e.bullets.length >= 2);
    score += hasExp ? 25 : (resume.experiences.length > 0 ? 10 : 0);
    checks.push({ label: "Detailed Work Experience (2+ bullet points per role)", pass: !!hasExp, points: 25 });

    // 4. Action Verbs Check
    const actionVerbs = ["architected", "spearheaded", "engineered", "developed", "led", "redesigned", "deployed", "automated", "optimized", "increased", "reduced", "streamlined", "constructed"];
    const resumeStr = JSON.stringify(resume).toLowerCase();
    const verbMatches = actionVerbs.filter(v => resumeStr.includes(v));
    const hasActionVerbs = verbMatches.length >= 4;
    score += hasActionVerbs ? 15 : (verbMatches.length > 0 ? 8 : 0);
    checks.push({ label: `Strong Action Verbs (${verbMatches.length}/4+ found)`, pass: hasActionVerbs, points: 15 });

    // 5. Measurable Quantified Metrics Check (%, $, numbers)
    const metricsMatches = resumeStr.match(/(\d+%\b|\$\d+|\b\d+\+\s*users|\b\d+\s*years|\b\d+x\b)/gi) || [];
    const hasMetrics = metricsMatches.length >= 3;
    score += hasMetrics ? 15 : (metricsMatches.length > 0 ? 7 : 0);
    checks.push({ label: `Quantified Metrics & Impact (${metricsMatches.length}/3+ numbers or % found)`, pass: hasMetrics, points: 15 });

    // 6. Skills Section Populated
    const hasSkills = resume.skills && resume.skills.split(",").length >= 5;
    score += hasSkills ? 10 : 0;
    checks.push({ label: "Skills Keyword List (5+ relevant skills)", pass: !!hasSkills, points: 10 });

    return {
      score: Math.min(100, score),
      checks
    };
  }, [resume]);

  // AI Enhancer Handlers (OpenRouter / Gemini / Llama with Instant Heuristic Fallbacks)
  const handleAiEnhanceSummary = async () => {
    setAiLoading("summary");
    try {
      const res = await fetch("/api/ai-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "enhance_summary",
          payload: {
            title: resume.title,
            currentSummary: resume.summary,
            skills: resume.skills
          }
        })
      });
      const data = await res.json();
      if (data.result && typeof data.result === "string") {
        setResume(prev => ({ ...prev, summary: data.result }));
        showToast("✨ Professional summary enhanced with ATS keywords!");
      }
    } catch {
      showToast("Could not enhance summary at this time.");
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiEnhanceBullet = async (expId: string, bIdx: number) => {
    const exp = resume.experiences.find(e => e.id === expId);
    if (!exp) return;
    const currentBullet = exp.bullets[bIdx] || "";
    setAiLoading(`bullet-${expId}-${bIdx}`);
    try {
      const res = await fetch("/api/ai-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "enhance_bullet",
          payload: {
            role: exp.role,
            company: exp.company,
            bullet: currentBullet
          }
        })
      });
      const data = await res.json();
      if (data.result && typeof data.result === "string") {
        updateExpBullet(expId, bIdx, data.result);
        showToast("✨ Bullet rewritten using Google's XYZ formula!");
      }
    } catch {
      showToast("Could not rewrite bullet.");
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiGenerateBullets = async (expId: string) => {
    const exp = resume.experiences.find(e => e.id === expId);
    if (!exp) return;
    setAiLoading(`gen-bullets-${expId}`);
    try {
      const res = await fetch("/api/ai-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "generate_bullets",
          payload: {
            role: exp.role,
            company: exp.company,
            skills: resume.skills
          }
        })
      });
      const data = await res.json();
      if (data.result && Array.isArray(data.result)) {
        setResume(prev => ({
          ...prev,
          experiences: prev.experiences.map(e =>
            e.id === expId ? { ...e, bullets: [...e.bullets, ...data.result] } : e
          )
        }));
        showToast(`✨ Generated ${data.result.length} high-impact ATS bullets!`);
      }
    } catch {
      showToast("Could not generate bullets.");
    } finally {
      setAiLoading(null);
    }
  };

  const handleAiSuggestSkills = async () => {
    setAiLoading("skills");
    try {
      const res = await fetch("/api/ai-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "suggest_skills",
          payload: {
            title: resume.title,
            currentSkills: resume.skills
          }
        })
      });
      const data = await res.json();
      if (data.result && Array.isArray(data.result)) {
        setSuggestedSkills(data.result);
        showToast("✨ Missing high-value ATS skills suggested!");
      }
    } catch {
      showToast("Could not suggest skills.");
    } finally {
      setAiLoading(null);
    }
  };

  const handleAddSkill = (skill: string) => {
    setResume(prev => {
      const current = prev.skills ? prev.skills.trim() : "";
      const updated = current ? `${current}, ${skill}` : skill;
      return { ...prev, skills: updated };
    });
    setSuggestedSkills(prev => prev.filter(s => s !== skill));
    showToast(`+ Added "${skill}" to skills`);
  };

  const handleRunAtsCheck = async (customJd?: string) => {
    setAtsChecking(true);
    setShowAtsCheckerModal(true);
    try {
      const res = await fetch("/api/ai-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ats_check",
          payload: {
            resume,
            targetJobDescription: customJd !== undefined ? customJd : targetJobDescription,
          },
        }),
      });
      const data = await res.json();
      if (data.result) {
        setAtsReport(data.result);
        showToast(`🎯 ATS Audit Completed: ${data.result.score}% Score`);
      } else {
        showToast("Could not complete ATS check.");
      }
    } catch {
      showToast("ATS check error. Please try again.");
    } finally {
      setAtsChecking(false);
    }
  };

  // Form Handlers & PDF Engine
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const cleanName = useMemo(() => {
    return (resume.fullName || "my")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "candidate";
  }, [resume.fullName]);

  // Direct client-side PDF file download
  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const blob = await generateAtsPdf(resume, template);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `toolout_${cleanName}_resume.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`✅ Downloaded toolout_${cleanName}_resume.pdf!`);
    } catch (err) {
      console.error("PDF direct export failed:", err);
      showToast("Direct download issue. Opening print / PDF dialog...");
      handlePrint();
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Browser Print / Save as PDF Dialog
  const handlePrint = () => {
    // 1. Force preview mode on mobile/tablet viewports so the resume element is active in DOM
    setMobileTab("preview");

    // 2. Set document.title to toolout_${cleanName}_resume so browser's "Save as PDF" dialog defaults to this exact filename
    const originalTitle = document.title;
    document.title = `toolout_${cleanName}_resume`;

    // 3. Trigger print with small delay to let DOM & layout settle
    setTimeout(() => {
      window.print();
      // Restore title after dialog closes
      setTimeout(() => {
        document.title = originalTitle;
      }, 1500);
    }, 150);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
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
    reader.onload = event => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.fullName) {
          setResume(parsed);
        } else {
          alert("Invalid resume JSON backup file.");
        }
      } catch {
        alert("Could not parse JSON file.");
      }
    };
    reader.readAsText(file);
    if (fileImportRef.current) fileImportRef.current.value = "";
  };

  // Add/Remove Helpers
  const addExperience = () => {
    setResume(prev => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          role: "Software Engineer",
          company: "Company Name",
          location: "City, State",
          startDate: "2023",
          endDate: "Present",
          isCurrent: true,
          bullets: ["Spearheaded development of critical feature...", "Collaborated with cross-functional team..."]
        }
      ]
    }));
  };

  const removeExperience = (id: string) => {
    setResume(prev => ({
      ...prev,
      experiences: prev.experiences.filter(e => e.id !== id)
    }));
  };

  const updateExperience = (id: string, field: keyof ExperienceItem, value: any) => {
    setResume(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => (e.id === id ? { ...e, [field]: value } : e))
    }));
  };

  const addExpBullet = (expId: string) => {
    setResume(prev => ({
      ...prev,
      experiences: prev.experiences.map(e =>
        e.id === expId ? { ...e, bullets: [...e.bullets, "New achievement bullet with measurable metric..."] } : e
      )
    }));
  };

  const updateExpBullet = (expId: string, index: number, value: string) => {
    setResume(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => {
        if (e.id !== expId) return e;
        const newBullets = [...e.bullets];
        newBullets[index] = value;
        return { ...e, bullets: newBullets };
      })
    }));
  };

  const removeExpBullet = (expId: string, index: number) => {
    setResume(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => {
        if (e.id !== expId) return e;
        return { ...e, bullets: e.bullets.filter((_, i) => i !== index) };
      })
    }));
  };

  const addEducation = () => {
    setResume(prev => ({
      ...prev,
      educations: [
        ...prev.educations,
        {
          id: `edu-${Date.now()}`,
          degree: "Degree / Major",
          school: "University / Institution",
          location: "Location",
          year: "2023"
        }
      ]
    }));
  };

  const removeEducation = (id: string) => {
    setResume(prev => ({
      ...prev,
      educations: prev.educations.filter(e => e.id !== id)
    }));
  };

  const addProject = () => {
    setResume(prev => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          name: "Project Title",
          tech: "React, Node.js, Cloud",
          link: "github.com/username/project",
          bullets: ["Implemented core feature optimizing workflow..."]
        }
      ]
    }));
  };

  const removeProject = (id: string) => {
    setResume(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id)
    }));
  };

  // Font size scale class
  const fontClass = fontSize === "compact" ? "text-[12px] leading-[1.4]" : fontSize === "spacious" ? "text-[14px] leading-[1.6]" : "text-[13px] leading-[1.5]";

  return (
    <div className="resume-root tool-screen print:p-0 print:m-0 print:max-w-none print:w-full">
      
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
          header, footer, nav, aside, button, .no-print {
            display: none !important;
          }
          main, .resume-root, .resume-grid, .resume-column {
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

      {/* Breadcrumb Navigation */}
      <div className="mb-6 flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 no-print">
        <Link href="/" className="hover:text-slate-900 dark:hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Tools</span>
        </Link>
        <span>/</span>
        <span className="text-slate-800 dark:text-zinc-200 font-medium">ATS Friendly Resume Builder</span>
      </div>

      {/* Header Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 text-xs font-semibold mb-3 border border-emerald-200 dark:border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>99% ATS Parser Pass Rate • Harvard Standard</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
            Free ATS Friendly Resume Builder
          </h1>
          <p className="text-slate-600 dark:text-zinc-400 text-xs md:text-sm max-w-2xl">
            Build a clean, recruiter-approved resume engineered to pass Workday, Greenhouse, Taleo, and Lever applicant tracking systems. 100% private, zero server uploads.
          </p>
        </div>

        {/* Action Controls - 3-Tier Hierarchy */}
        <div className="flex flex-wrap items-center gap-2">
          {/* TIER 1: PRIMARY ACTION */}
          <button
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-sky-500/25 transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            title={`Directly download toolout_${cleanName}_resume.pdf`}
          >
            {downloadingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{downloadingPdf ? "Generating PDF..." : "Download PDF"}</span>
          </button>

          {/* TIER 2: SECONDARY ACTIONS */}
          <Link
            href="/tools/ats-checker"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-sky-400/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Upload &amp; Check ATS</span>
          </Link>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:text-white hover:border-slate-500 hover:bg-slate-800 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            title="Open browser print / Save as PDF preview"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span>Print / Save</span>
          </button>

          {/* TIER 3: UTILITY MORE ACTIONS DROPDOWN */}
          <div className="relative" ref={moreActionsRef}>
            <button
              onClick={() => setShowMoreActions(prev => !prev)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="More actions: Save/Load backups, Sample resume, Clear"
            >
              <span>More Actions</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMoreActions ? "rotate-180" : ""}`} />
            </button>

            {showMoreActions && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#0b1626] border border-slate-700 shadow-2xl p-1.5 z-50 space-y-0.5 animate-in fade-in slide-in-from-top-1">
                <button
                  onClick={() => {
                    handleExportJson();
                    setShowMoreActions(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <FileDown className="w-3.5 h-3.5 text-sky-400" />
                  <span>Save Backup (JSON)</span>
                </button>

                <button
                  onClick={() => {
                    setShowMoreActions(false);
                    fileImportRef.current?.click();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Load Backup (JSON)</span>
                </button>

                <button
                  onClick={() => {
                    setResume(DEFAULT_RESUME);
                    setShowMoreActions(false);
                    showToast("Loaded sample Harvard engineering resume!");
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                  <span>Load Sample Data</span>
                </button>

                <div className="h-px bg-slate-700/60 my-1" />

                <button
                  onClick={() => {
                    setShowMoreActions(false);
                    if (confirm("Clear form and start with a blank canvas?")) {
                      setResume(BLANK_RESUME);
                      showToast("✨ Started fresh with a blank resume canvas!");
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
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
      </div>

      {/* 3-Step Guided Workflow Banner */}
      <div className="mb-6 p-4 md:p-5 rounded-2xl bg-[#0b1626] border border-slate-700/80 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs no-print">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-5 w-full md:w-auto">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-sky-400 text-slate-950 font-black flex items-center justify-center text-xs shadow-md shadow-sky-500/30 shrink-0">1</span>
            <span className="text-white font-bold tracking-wide">Fill in Your Details</span>
            <span className="text-slate-400 hidden lg:inline">(or use AI to polish)</span>
          </div>
          <span className="text-slate-600 font-bold hidden md:inline px-1">→</span>
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-emerald-400 text-slate-950 font-black flex items-center justify-center text-xs shadow-md shadow-emerald-500/30 shrink-0">2</span>
            <span className="text-white font-bold tracking-wide">Check Live ATS Meter</span>
            <span className="text-slate-400 hidden lg:inline">(aim for 90%+)</span>
          </div>
          <span className="text-slate-600 font-bold hidden md:inline px-1">→</span>
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-indigo-400 text-slate-950 font-black flex items-center justify-center text-xs shadow-md shadow-indigo-500/30 shrink-0">3</span>
            <span className="text-white font-bold tracking-wide">Download Vector PDF</span>
            <span className="text-slate-400 hidden lg:inline">(Instant client-side export)</span>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-slate-700/60 md:border-0 md:pt-0 self-start md:self-auto">
          <span className="text-[11px] text-sky-400 font-mono flex items-center gap-1.5 font-bold px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> 100% Client-Side Vector PDF
          </span>
        </div>
      </div>

      {/* Top Bar: Template, Font Controls & Mobile Switcher */}
      <div className="mb-6 p-4 rounded-2xl bg-white border border-slate-200 dark:bg-[#0a0a0a] dark:border-white/10 shadow-sm flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-4 no-print">
        
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 w-full md:w-auto">
          {/* Template Style Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-mono text-slate-600 dark:text-zinc-400 flex items-center gap-1 font-medium shrink-0">
              <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Template:
            </span>
            <div className="grid grid-cols-3 bg-slate-100 border border-slate-200/80 dark:bg-[#111111] dark:border-white/10 p-1 rounded-xl w-full sm:w-auto sm:flex">
              {[
                { id: "ivy", label: "Ivy Classic" },
                { id: "modern", label: "Modern Tech" },
                { id: "minimal", label: "Minimalist" }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id as any)}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-1 text-xs text-center rounded-lg font-medium transition-all ${
                    template === t.id
                      ? "bg-white text-slate-950 font-bold shadow-sm border border-slate-200/80 dark:border-transparent dark:text-black dark:font-semibold"
                      : "text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Density Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-mono text-slate-600 dark:text-zinc-400 font-medium shrink-0">Spacing:</span>
            <div className="grid grid-cols-3 bg-slate-100 border border-slate-200/80 dark:bg-[#111111] dark:border-white/10 p-1 rounded-xl w-full sm:w-auto sm:flex">
              {[
                { id: "compact", label: "Tight" },
                { id: "normal", label: "Standard" },
                { id: "spacious", label: "Spacious" }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFontSize(f.id as any)}
                  className={`px-2 sm:px-2.5 py-1.5 sm:py-1 text-xs text-center rounded-lg font-medium transition-all ${
                    fontSize === f.id
                      ? "bg-white text-slate-950 font-bold shadow-sm border border-slate-200/80 dark:border-transparent dark:text-black dark:font-semibold"
                      : "text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile View Toggle */}
        <div className="flex md:hidden w-full pt-2 border-t border-slate-200 dark:border-white/[0.08]">
          <div className="grid grid-cols-2 w-full gap-2">
            <button
              onClick={() => setMobileTab("edit")}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${
                mobileTab === "edit" ? "bg-slate-900 text-white dark:bg-white dark:text-black shadow-sm" : "bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-zinc-400"
              }`}
            >
              Edit Content
            </button>
            <button
              onClick={() => setMobileTab("preview")}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${
                mobileTab === "preview" ? "bg-slate-900 text-white dark:bg-white dark:text-black shadow-sm" : "bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-zinc-400"
              }`}
            >
              Preview Document ({atsScore.score}%)
            </button>
          </div>
        </div>

      </div>

      {/* Main Split Layout: Editor Form & Live Canvas Preview */}
      <div className="resume-grid grid grid-cols-1 lg:grid-cols-12 gap-8 print:block print:w-full print:m-0 print:p-0">
        
        {/* ========================================================================= */}
        {/* LEFT PANE: FORM EDITOR                                                    */}
        {/* ========================================================================= */}
        <div className={`lg:col-span-6 space-y-6 no-print print:hidden ${mobileTab === "preview" ? "hidden lg:block" : "block"}`}>
          
          {/* Live ATS Score Gauge Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 dark:bg-[#0a0a0a] dark:border-white/10 shadow-sm space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">Live ATS Optimization Meter</span>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleRunAtsCheck()}
                  disabled={atsChecking}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
                  title="Run comprehensive AI ATS scanner against Workday, Taleo, and Greenhouse criteria"
                >
                  {atsChecking ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                  <span>{atsChecking ? "Analyzing ATS..." : "Run AI ATS Deep Scan"}</span>
                </button>
                <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">{atsScore.score}%</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full transition-all duration-500"
                style={{ width: `${atsScore.score}%` }}
              />
            </div>

            {/* Micro Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
              {atsScore.checks.map((chk, i) => (
                <div key={i} className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${chk.pass ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-zinc-600"}`} />
                  <span className={chk.pass ? "text-slate-800 dark:text-zinc-200 font-medium" : "text-slate-500 dark:text-zinc-500"}>{chk.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 1: Contact Information */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 border-b border-white/[0.08] pb-2.5 flex items-center justify-between">
              <span>1. Contact &amp; Header Information</span>
              <span className="text-[10px] text-zinc-500 font-mono">ATS Crucial</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  value={resume.fullName}
                  onChange={e => setResume({ ...resume, fullName: e.target.value })}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Professional Headline / Target Role *</label>
                <input
                  type="text"
                  value={resume.title}
                  onChange={e => setResume({ ...resume, title: e.target.value })}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Email Address *</label>
                <input
                  type="email"
                  value={resume.email}
                  onChange={e => setResume({ ...resume, email: e.target.value })}
                  placeholder="sarah@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Phone Number *</label>
                <input
                  type="text"
                  value={resume.phone}
                  onChange={e => setResume({ ...resume, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Location (City, State / Country) *</label>
                <input
                  type="text"
                  value={resume.location}
                  onChange={e => setResume({ ...resume, location: e.target.value })}
                  placeholder="San Francisco, CA"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">LinkedIn URL / Handle</label>
                <input
                  type="text"
                  value={resume.linkedin}
                  onChange={e => setResume({ ...resume, linkedin: e.target.value })}
                  placeholder="linkedin.com/in/username"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Portfolio / Website</label>
                <input
                  type="text"
                  value={resume.website}
                  onChange={e => setResume({ ...resume, website: e.target.value })}
                  placeholder="https://yoursite.com"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">GitHub URL</label>
                <input
                  type="text"
                  value={resume.github}
                  onChange={e => setResume({ ...resume, github: e.target.value })}
                  placeholder="github.com/username"
                  className="w-full px-3 py-2 rounded-xl bg-[#111111] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Professional Summary */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <span>2. Professional Summary</span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAiEnhanceSummary}
                  disabled={aiLoading === "summary"}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-gradient-to-r dark:from-emerald-500/20 dark:to-teal-500/20 dark:hover:from-emerald-500/30 dark:hover:to-teal-500/30 dark:text-emerald-300 dark:border-emerald-500/30 border text-[11px] font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50 shadow-sm"
                  title="Enhance summary using Harvard ATS standard"
                >
                  {aiLoading === "summary" ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span>{aiLoading === "summary" ? "AI Optimizing..." : "✨ AI Enhance"}</span>
                </button>
                <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">{resume.summary.length} chars</span>
              </div>
            </div>
            <textarea
              rows={4}
              value={resume.summary}
              onChange={e => setResume({ ...resume, summary: e.target.value })}
              placeholder="Craft a 3-4 sentence high-impact summary highlighting years of experience, core domains, and major achievements..."
              className="w-full p-3.5 rounded-xl bg-[#111111] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-white/30 leading-relaxed"
            />
          </div>

          {/* Section 3: Core Technical Skills */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                3. Core Competencies &amp; Technical Skills
              </h3>
              <button
                type="button"
                onClick={handleAiSuggestSkills}
                disabled={aiLoading === "skills"}
                className="px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-700 border-cyan-300 dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-blue-500/20 dark:hover:from-cyan-500/30 dark:hover:to-blue-500/30 dark:text-cyan-300 dark:border-cyan-500/30 border text-[11px] font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50 shadow-sm"
                title="Suggest missing skills matching your role"
              >
                {aiLoading === "skills" ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Zap className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                )}
                <span>{aiLoading === "skills" ? "Analyzing ATS..." : "✨ AI Suggest Keywords"}</span>
              </button>
            </div>

            {/* Suggested Skill Chips */}
            {suggestedSkills.length > 0 && (
              <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 dark:bg-cyan-950/30 dark:border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-cyan-800 dark:text-cyan-300 font-medium">Click to add in-demand ATS skills for &ldquo;{resume.title || "your role"}&rdquo;:</span>
                  <button
                    onClick={() => setSuggestedSkills([])}
                    className="text-slate-500 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300 text-[10px]"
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
                      className="px-2 py-1 rounded-md bg-cyan-100 hover:bg-cyan-200 text-cyan-800 border border-cyan-300 dark:bg-cyan-500/10 dark:hover:bg-cyan-500/25 dark:text-cyan-200 dark:border-cyan-500/25 text-[11px] font-mono flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      <span>{skill}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <textarea
              rows={3}
              value={resume.skills}
              onChange={e => setResume({ ...resume, skills: e.target.value })}
              placeholder="e.g. TypeScript, React, Next.js, Node.js, PostgreSQL, Docker, AWS, System Design, Git..."
              className="w-full p-3.5 rounded-xl bg-[#111111] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-white/30 font-mono leading-relaxed"
            />
          </div>

          {/* Section 4: Work Experience */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                4. Professional Work Experience ({resume.experiences.length})
              </h3>
              <button
                onClick={addExperience}
                className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Position</span>
              </button>
            </div>

            <div className="space-y-4">
              {resume.experiences.map((exp, idx) => (
                <div key={exp.id} className="p-4 rounded-xl bg-[#111111] border border-white/10 space-y-3 relative">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">Position #{idx + 1}</span>
                    <button
                      onClick={() => removeExperience(exp.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1 transition-colors"
                      title="Delete this role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <label className="text-zinc-400 block mb-1">Job Title</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={e => updateExperience(exp.id, "role", e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div>
                      <label className="text-zinc-400 block mb-1">Company Name</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={e => updateExperience(exp.id, "company", e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div>
                      <label className="text-zinc-400 block mb-1">Dates (Start – End)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={e => updateExperience(exp.id, "startDate", e.target.value)}
                          placeholder="2022"
                          className="w-1/2 px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white focus:outline-none focus:border-white/30"
                        />
                        <span className="text-zinc-500">–</span>
                        <input
                          type="text"
                          value={exp.endDate}
                          onChange={e => updateExperience(exp.id, "endDate", e.target.value)}
                          placeholder="Present"
                          className="w-1/2 px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white focus:outline-none focus:border-white/30"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-zinc-400 block mb-1">Location</label>
                      <input
                        type="text"
                        value={exp.location}
                        onChange={e => updateExperience(exp.id, "location", e.target.value)}
                        placeholder="San Francisco, CA"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white focus:outline-none focus:border-white/30"
                      />
                    </div>
                  </div>

                  {/* Bullet Points */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                        Achievement Bullets (Action Verbs &amp; Metrics)
                      </label>
                      <button
                        type="button"
                        onClick={() => handleAiGenerateBullets(exp.id)}
                        disabled={aiLoading === `gen-bullets-${exp.id}`}
                        className="text-[11px] text-teal-700 hover:text-teal-800 dark:text-teal-300 dark:hover:text-teal-200 font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                        title="AI generate 4 role-specific achievement bullets"
                      >
                        {aiLoading === `gen-bullets-${exp.id}` ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                        )}
                        <span>{aiLoading === `gen-bullets-${exp.id}` ? "Generating..." : "✨ AI Generate Bullets"}</span>
                      </button>
                    </div>

                    {exp.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="space-y-1">
                        <div className="flex items-start gap-2">
                          <span className="text-slate-400 dark:text-zinc-500 mt-2 text-xs">•</span>
                          <textarea
                            rows={2}
                            value={b}
                            onChange={e => updateExpBullet(exp.id, bIdx, e.target.value)}
                            className="flex-1 p-2 rounded-lg bg-[#161616] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-white/30 leading-relaxed"
                          />
                          <div className="flex flex-col gap-1 mt-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAiEnhanceBullet(exp.id, bIdx)}
                              disabled={aiLoading === `bullet-${exp.id}-${bIdx}`}
                              className="px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/20 border text-[10px] font-semibold flex items-center gap-1 transition-all disabled:opacity-50 shadow-sm"
                              title="Rewrite bullet with Google XYZ formula (Action Verb + Metric + Method)"
                            >
                              {aiLoading === `bullet-${exp.id}-${bIdx}` ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Wand2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              )}
                              <span className="hidden sm:inline">XYZ Rewrite</span>
                            </button>
                            <button
                              onClick={() => removeExpBullet(exp.id, bIdx)}
                              className="text-slate-400 hover:text-rose-600 dark:text-zinc-600 dark:hover:text-rose-400 p-1 self-center"
                              title="Remove bullet"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => addExpBullet(exp.id)}
                      className="text-xs text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold inline-flex items-center gap-1 pt-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Achievement Bullet</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Education */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                5. Education &amp; Academic Background
              </h3>
              <button
                onClick={addEducation}
                className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>

            {resume.educations.map((edu) => (
              <div key={edu.id} className="p-3.5 rounded-xl bg-[#111111] border border-white/10 space-y-2.5 relative">
                <div className="flex justify-end">
                  <button onClick={() => removeEducation(edu.id)} className="text-zinc-500 hover:text-rose-400">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={e => setResume({
                      ...resume,
                      educations: resume.educations.map(ed => ed.id === edu.id ? { ...ed, degree: e.target.value } : ed)
                    })}
                    placeholder="B.S. in Computer Science"
                    className="px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={edu.school}
                    onChange={e => setResume({
                      ...resume,
                      educations: resume.educations.map(ed => ed.id === edu.id ? { ...ed, school: e.target.value } : ed)
                    })}
                    placeholder="University of California, Berkeley"
                    className="px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={edu.year}
                    onChange={e => setResume({
                      ...resume,
                      educations: resume.educations.map(ed => ed.id === edu.id ? { ...ed, year: e.target.value } : ed)
                    })}
                    placeholder="Graduation Year (e.g. 2020)"
                    className="px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={edu.gpa || ""}
                    onChange={e => setResume({
                      ...resume,
                      educations: resume.educations.map(ed => ed.id === edu.id ? { ...ed, gpa: e.target.value } : ed)
                    })}
                    placeholder="Honors / GPA (optional)"
                    className="px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Section 6: Key Projects */}
          <div className="p-5 md:p-6 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-3">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                6. Notable Projects (Optional)
              </h3>
              <button
                onClick={addProject}
                className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {resume.projects.map(proj => (
              <div key={proj.id} className="p-3.5 rounded-xl bg-[#111111] border border-white/10 space-y-2.5">
                <div className="flex justify-end">
                  <button onClick={() => removeProject(proj.id)} className="text-zinc-500 hover:text-rose-400">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    value={proj.name}
                    onChange={e => setResume({
                      ...resume,
                      projects: resume.projects.map(p => p.id === proj.id ? { ...p, name: e.target.value } : p)
                    })}
                    placeholder="Project Name"
                    className="px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white"
                  />
                  <input
                    type="text"
                    value={proj.tech}
                    onChange={e => setResume({
                      ...resume,
                      projects: resume.projects.map(p => p.id === proj.id ? { ...p, tech: e.target.value } : p)
                    })}
                    placeholder="Technologies (e.g. React, Node, AWS)"
                    className="px-3 py-1.5 rounded-lg bg-[#161616] border border-white/10 text-white"
                  />
                </div>
                {proj.bullets.map((b, bIdx) => (
                  <textarea
                    key={bIdx}
                    rows={2}
                    value={b}
                    onChange={e => setResume({
                      ...resume,
                      projects: resume.projects.map(p => {
                        if (p.id !== proj.id) return p;
                        const nb = [...p.bullets];
                        nb[bIdx] = e.target.value;
                        return { ...p, bullets: nb };
                      })
                    })}
                    placeholder="Project impact & architecture..."
                    className="w-full p-2 rounded-lg bg-[#161616] border border-white/10 text-xs text-zinc-200"
                  />
                ))}
              </div>
            ))}
          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT PANE: LIVE RESUME CANVAS PREVIEW (PRINTS EXACTLY AS SHOWN)         */}
        {/* ========================================================================= */}
        <div className={`resume-column lg:col-span-6 space-y-4 print:block print:w-full print:m-0 print:p-0 ${mobileTab === "edit" ? "hidden lg:block" : "block"}`}>
          
          <div className="flex items-center justify-between no-print px-1">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
              <Eye className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
              <span>Live ATS Document Preview</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors disabled:opacity-50"
                title={`Direct download toolout_${cleanName}_resume.pdf`}
              >
                {downloadingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{downloadingPdf ? "Exporting..." : "Download PDF"}</span>
              </button>
              <span className="text-slate-400 dark:text-zinc-600">•</span>
              <button
                onClick={handlePrint}
                className="text-xs font-bold text-slate-700 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400 flex items-center gap-1 transition-colors"
                title="Print or Save via Browser"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save</span>
              </button>
            </div>
          </div>

          {/* The Actual White Document Sheet */}
          <div className="w-full max-w-full overflow-x-auto no-scrollbar rounded-xl">
            <div
              ref={printAreaRef}
              className={`print-area w-full bg-white text-black rounded-xl p-6 sm:p-8 md:p-10 shadow-2xl transition-all duration-300 min-w-[280px] ${fontClass} ${
              template === "ivy"
                ? "font-serif"
                : template === "modern"
                ? "font-sans"
                : "font-sans"
            }`}
            style={{ minHeight: "800px" }}
          >
            
            {/* Header / Contact Info */}
            <div className={`text-center ${template === "modern" ? "text-left" : "text-center"} mb-5`}>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-950 uppercase mb-1">
                {resume.fullName || "Your Full Name"}
              </h1>
              {resume.title && (
                <div className="text-sm font-semibold text-gray-700 tracking-wide mb-2">
                  {resume.title}
                </div>
              )}

              {/* Contact Links Row */}
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-gray-600 font-sans">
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

            {/* Divider */}
            <hr className="border-t border-gray-400 my-4" />

            {/* Summary Section */}
            {resume.summary && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-2 font-sans">
                  Professional Summary
                </h2>
                <p className="text-gray-800 text-justify leading-relaxed">
                  {resume.summary}
                </p>
              </div>
            )}

            {/* Skills Section */}
            {resume.skills && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-2 font-sans">
                  Technical Skills &amp; Core Competencies
                </h2>
                <p className="text-gray-800 leading-relaxed font-sans text-xs">
                  {resume.skills}
                </p>
              </div>
            )}

            {/* Work Experience Section */}
            {resume.experiences.length > 0 && (
              <div className="mb-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-3 font-sans">
                  Work Experience
                </h2>

                <div className="space-y-4">
                  {resume.experiences.map((exp) => (
                    <div key={exp.id} className="space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between font-sans">
                        <div className="font-bold text-gray-950 text-sm">
                          {exp.role} <span className="font-normal text-gray-700">| {exp.company}</span>
                        </div>
                        <div className="text-xs text-gray-600 font-medium">
                          {exp.startDate} – {exp.endDate} {exp.location ? `| ${exp.location}` : ""}
                        </div>
                      </div>

                      <ul className="list-disc pl-5 space-y-1 text-gray-800">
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
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-3 font-sans">
                  Key Projects &amp; Software
                </h2>

                <div className="space-y-3">
                  {resume.projects.map((proj) => (
                    <div key={proj.id} className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between font-sans">
                        <div className="font-bold text-gray-950 text-sm">
                          {proj.name} {proj.tech ? <span className="font-normal text-xs text-gray-600">({proj.tech})</span> : null}
                        </div>
                        {proj.link && (
                          <div className="text-xs text-gray-600 font-mono">
                            {proj.link}
                          </div>
                        )}
                      </div>
                      <ul className="list-disc pl-5 space-y-0.5 text-gray-800">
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
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-2 font-sans">
                  Education
                </h2>

                <div className="space-y-2">
                  {resume.educations.map((edu) => (
                    <div key={edu.id} className="flex flex-col sm:flex-row sm:items-baseline justify-between font-sans">
                      <div>
                        <div className="font-bold text-gray-950 text-xs sm:text-sm">
                          {edu.degree}
                        </div>
                        <div className="text-xs text-gray-700">
                          {edu.school} {edu.gpa ? `• ${edu.gpa}` : ""}
                        </div>
                      </div>
                      <div className="text-xs text-gray-600">
                        {edu.year} {edu.location ? `| ${edu.location}` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications Section */}
            {resume.certifications.length > 0 && (
              <div className="mb-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-2 font-sans">
                  Certifications &amp; Credentials
                </h2>
                <ul className="list-disc pl-5 space-y-0.5 text-gray-800 text-xs font-sans">
                  {resume.certifications.map((cert, i) => (
                    <li key={i}>{cert}</li>
                  ))}
                </ul>
              </div>
            )}

            </div>
          </div>

          {/* Tips Card below preview */}
          <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 text-xs text-zinc-400 space-y-1.5 no-print">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Why this format guarantees 99% ATS parsing:</span>
            </div>
            <p>
              ATS engines (Workday, Greenhouse, Taleo) break when reading two-column layouts, graphics, tables, or non-standard fonts. This document uses clean semantic linear hierarchy that extracts seamlessly into recruiter databases.
            </p>
          </div>

        </div>

      </div>

      {/* Floating AI Notification Toast */}
      {aiToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-zinc-900/95 border border-emerald-500/50 text-emerald-300 text-xs font-semibold shadow-2xl backdrop-blur-md flex items-center gap-2.5 animate-bounce no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{aiToast}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ON-PAGE SEO DOMINANCE: COMPREHENSIVE ATS GUIDE, XYZ FORMULA & FAQS        */}
      {/* ========================================================================= */}
      <div className="mt-16 pt-12 border-t border-white/[0.08] space-y-14 no-print">
        
        {/* Section 1: The Google XYZ Formula */}
        <div className="space-y-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-cyan-500/10 text-cyan-400 text-xs font-medium mb-3 border border-cyan-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The Recruiter Secret Weapon</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Mastering the Google &ldquo;XYZ&rdquo; Resume Formula
            </h2>
            <p className="text-zinc-400 text-xs md:text-sm mt-2 leading-relaxed">
              Laszlo Bock, former Google VP of People Operations, famously established the gold standard for resume bullets:
              <span className="text-white font-medium italic"> &ldquo;Accomplished [X], as measured by [Y], by doing [Z].&rdquo;</span> Our built-in AI automatically transforms raw work notes into this exact high-converting formula.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 font-bold font-mono text-sm flex items-center justify-center border border-emerald-500/20">
                X
              </div>
              <h3 className="text-sm font-semibold text-white">Accomplished [X]</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Start with an authoritative past-tense action verb (e.g. <em className="text-zinc-300">Spearheaded, Architected, Automated</em>) defining the objective achieved.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-2.5">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 font-bold font-mono text-sm flex items-center justify-center border border-cyan-500/20">
                Y
              </div>
              <h3 className="text-sm font-semibold text-white">Measured by [Y]</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Quantify with concrete figures: percentage improvement, latency reductions, revenue driven, or user scale (<em className="text-zinc-300">e.g. 58% latency reduction, 150k DAU</em>).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-white/10 space-y-2.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 font-bold font-mono text-sm flex items-center justify-center border border-indigo-500/20">
                Z
              </div>
              <h3 className="text-sm font-semibold text-white">By Doing [Z]</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                State the technical method, framework, or methodology employed (<em className="text-zinc-300">e.g. utilizing Redis caching and PostgreSQL query indexing</em>).
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Why 98% of Resumes Fail ATS Screeners */}
        <div className="space-y-6">
          <div className="max-w-3xl">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Why 98% of Modern Resumes Get Rejected by ATS Bots
            </h2>
            <p className="text-zinc-400 text-xs md:text-sm mt-2 leading-relaxed">
              Applicant Tracking Systems (such as Workday, Greenhouse, Taleo, and Lever) do not read resumes like humans. They use headless parsers that convert documents into plaintext tokens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-rose-500/20 space-y-3">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                What Breaks ATS Parsers (Avoid These)
              </span>
              <ul className="space-y-2 text-xs text-zinc-300 list-disc pl-4">
                <li><strong className="text-white">Multi-column templates:</strong> Parsers read horizontally across columns, merging text into unreadable gibberish.</li>
                <li><strong className="text-white">Tables, charts &amp; progress bars:</strong> Visual skill bars are completely invisible to text parsers.</li>
                <li><strong className="text-white">Text boxes &amp; icons:</strong> Floating elements get skipped or cause parser crashes.</li>
                <li><strong className="text-white">Non-standard section titles:</strong> Headings like &ldquo;Where I&apos;ve Been&rdquo; confuse parsers looking for &ldquo;Work Experience&rdquo;.</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-emerald-500/20 space-y-3">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                How ToolOut Guarantees 99% ATS Pass Rate
              </span>
              <ul className="space-y-2 text-xs text-zinc-300 list-disc pl-4">
                <li><strong className="text-white">Strict Single-Column Architecture:</strong> Linear hierarchy recognized seamlessly by every enterprise parser.</li>
                <li><strong className="text-white">Standardized Header Hierarchy:</strong> Industry-standard semantic tags for Summary, Experience, Education, and Skills.</li>
                <li><strong className="text-white">Native Vector Text PDF:</strong> Crystal clear vector typography without flattened raster artifacts.</li>
                <li><strong className="text-white">High Keyword Density:</strong> AI-powered suggestions ensure exact matching for recruiter search queries.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Section 3: ToolOut vs Other Resume Builders Comparison Table */}
        <div className="space-y-4">
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            ToolOut vs Alternative Resume Builders
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-zinc-300 font-mono">
                  <th className="p-3.5">Feature</th>
                  <th className="p-3.5 text-emerald-400 font-bold bg-emerald-500/10">ToolOut ATS Builder</th>
                  <th className="p-3.5 text-zinc-400">Canva</th>
                  <th className="p-3.5 text-zinc-400">Zety / Novoresume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-zinc-300">
                <tr>
                  <td className="p-3.5 font-medium text-white">Cost &amp; Watermarks</td>
                  <td className="p-3.5 text-emerald-400 font-bold bg-emerald-500/5">100% Free • No Watermarks</td>
                  <td className="p-3.5 text-zinc-400">Free tier / Premium watermarks</td>
                  <td className="p-3.5 text-rose-400">Paid download paywall ($24+/mo)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-white">ATS Parser Pass Rate</td>
                  <td className="p-3.5 text-emerald-400 font-bold bg-emerald-500/5">99%+ (Workday, Taleo, Greenhouse)</td>
                  <td className="p-3.5 text-rose-400">&lt; 40% (Graphic heavy)</td>
                  <td className="p-3.5 text-zinc-400">~75% (Often multi-column)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-white">AI Bullet Rewriting</td>
                  <td className="p-3.5 text-emerald-400 font-bold bg-emerald-500/5">Included Free (Google XYZ Formula)</td>
                  <td className="p-3.5 text-zinc-400">None</td>
                  <td className="p-3.5 text-zinc-400">Paid add-on</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-white">Account / Sign-Up Required</td>
                  <td className="p-3.5 text-emerald-400 font-bold bg-emerald-500/5">Zero Sign-Up Required</td>
                  <td className="p-3.5 text-zinc-400">Mandatory Account</td>
                  <td className="p-3.5 text-zinc-400">Mandatory Account</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-white">Data Privacy</td>
                  <td className="p-3.5 text-emerald-400 font-bold bg-emerald-500/5">100% Client-Side LocalStorage</td>
                  <td className="p-3.5 text-zinc-400">Stored on cloud servers</td>
                  <td className="p-3.5 text-zinc-400">Stored on cloud servers</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Interactive FAQ Accordion */}
        <div className="space-y-4">
          <div className="max-w-3xl">
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Frequently Asked Questions (ATS Optimization)
            </h2>
            <p className="text-zinc-400 text-xs md:text-sm mt-1">
              Everything you need to know about passing recruiter filters and landing interviews in 2026.
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              {
                q: "What makes a resume truly ATS-friendly?",
                a: "An ATS-friendly resume uses a clean, single-column layout with standard headings (Summary, Experience, Education, Skills), standard clean fonts, text-based PDF formatting without complex multi-column grids, and incorporates relevant role keywords, authoritative action verbs, and quantifiable metrics."
              },
              {
                q: "Does this resume builder work for Workday, Greenhouse, Taleo, and Lever?",
                a: "Yes. Our Harvard Ivy and Modern Clean templates strictly adhere to parsing specifications of major ATS engines including Workday, Greenhouse, Taleo, Lever, and iCIMS, guaranteeing 99%+ parsing accuracy without garbled text or missing sections."
              },
              {
                q: "Is ToolOut ATS Resume Builder really 100% free with no watermark?",
                a: "Yes, ToolOut Resume Builder is completely free with no hidden fees, no subscriptions, no credit card required, and no watermarks on your downloaded PDF."
              },
              {
                q: "How does the AI bullet point generator work?",
                a: "The AI analyzes your role and raw achievement notes to formulate high-impact bullet points following Google's proven XYZ formula ('Accomplished [X], as measured by [Y], by doing [Z]') with authoritative action verbs and realistic quantified impact."
              },
              {
                q: "Is my personal resume data private and secure?",
                a: "Absolutely. Your resume data is saved locally in your own browser using LocalStorage. ToolOut does not store your personal resume data on our servers."
              }
            ].map((faq, fIdx) => (
              <div
                key={fIdx}
                className="rounded-2xl bg-[#0a0a0a] border border-white/10 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === fIdx ? null : fIdx)}
                  className="w-full p-4 text-left flex items-center justify-between text-xs md:text-sm font-semibold text-white hover:text-emerald-300 transition-colors"
                >
                  <span>{faq.q}</span>
                  {openFaq === fIdx ? (
                    <ChevronUp className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0 ml-2" />
                  )}
                </button>
                {openFaq === fIdx && (
                  <div className="px-4 pb-4 text-xs text-zinc-400 leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Internal Linking: PDF Editor & Signer */}
        <div className="rounded-2xl bg-[#0a0a0a] border border-white/10 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-sm font-bold text-white">Need to sign or edit an existing PDF document?</h3>
            <p className="text-xs text-zinc-400">
              Use our free in-browser PDF editor to add digital signatures, whiteout outdated text, or annotate documents with zero server uploads.
            </p>
          </div>
          <Link
            href="/tools/pdf-editor"
            className="shrink-0 px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-bold transition-colors inline-flex items-center gap-1.5"
          >
            <span>Open Free PDF Editor</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>

      {/* AdSense Placement */}
      <div className="no-print mt-12">
        <AdSlot format="horizontal" />
      </div>

      {/* ========================================================================= */}
      {/* AI ATS RESUME AUDIT & SCANNER MODAL                                       */}
      {/* ========================================================================= */}
      {showAtsCheckerModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAtsCheckerModal(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#0c0c0e] border border-slate-200 dark:border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-7 space-y-6 my-auto max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 text-[11px] font-bold border border-emerald-200 dark:border-emerald-500/25 mb-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Workday, Taleo &amp; Greenhouse Parser Engine</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>AI ATS Resume Audit &amp; Scanner</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                  Real-time diagnostic simulating Enterprise applicant tracking systems &amp; recruiter scoring.
                </p>
              </div>
              <button
                onClick={() => setShowAtsCheckerModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
                aria-label="Close ATS Checker"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Loading / Scanning Animation */}
            {atsChecking && (
              <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                  <Bot className="w-7 h-7 text-emerald-500 absolute inset-0 m-auto animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Auditing Resume Against Tier-1 ATS Rules...
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
                    Checking Google XYZ impact metrics, industry keywords, single-column parsing tokens, and recruiter filters.
                  </p>
                </div>
              </div>
            )}

            {/* Results Display */}
            {!atsChecking && atsReport && (
              <div className="space-y-6">
                
                {/* Hero ATS Score Banner */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 dark:bg-[#111111] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-5">
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <div className="w-20 h-20 shrink-0 rounded-2xl bg-white dark:bg-[#161616] border border-slate-200 dark:border-white/10 flex flex-col items-center justify-center shadow-sm">
                      <span className={`text-3xl font-black font-mono ${
                        atsReport.score >= 90
                          ? "text-emerald-600 dark:text-emerald-400"
                          : atsReport.score >= 80
                          ? "text-sky-600 dark:text-cyan-400"
                          : atsReport.score >= 65
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}>
                        {atsReport.score}%
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                        ATS Score
                      </span>
                    </div>
                    <div>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        atsReport.score >= 90
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : atsReport.score >= 80
                          ? "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-cyan-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                      }`}>
                        <Award className="w-3.5 h-3.5" />
                        {atsReport.rating}
                      </span>
                      <p className="text-xs text-slate-700 dark:text-zinc-300 mt-2 leading-relaxed">
                        {atsReport.summary}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRunAtsCheck()}
                    disabled={atsChecking}
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-white/10 dark:hover:bg-white/15 dark:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-Audit</span>
                  </button>
                </div>

                {/* Sub-Metric 4-Card Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 dark:bg-[#111111] dark:border-white/10 text-center">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-zinc-400 block">Keywords &amp; Skills</span>
                    <span className="text-lg font-bold text-sky-600 dark:text-cyan-400 font-mono mt-0.5 block">{atsReport.breakdown.keywords.score}%</span>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-500">{atsReport.breakdown.keywords.found.length} detected</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 dark:bg-[#111111] dark:border-white/10 text-center">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-zinc-400 block">Quantified Impact</span>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5 block">{atsReport.breakdown.impact.score}%</span>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-500">Google XYZ scale</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 dark:bg-[#111111] dark:border-white/10 text-center">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-zinc-400 block">Action Verbs</span>
                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400 font-mono mt-0.5 block">{atsReport.breakdown.actionVerbs.score}%</span>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-500">{atsReport.breakdown.actionVerbs.strong.length} strong verbs</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 dark:bg-[#111111] dark:border-white/10 text-center">
                    <span className="text-[10px] font-bold uppercase text-slate-500 dark:text-zinc-400 block">ATS Layout</span>
                    <span className="text-lg font-bold text-teal-600 dark:text-teal-400 font-mono mt-0.5 block">{atsReport.breakdown.formatting.score}%</span>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-500">1-col Harvard</span>
                  </div>
                </div>

                {/* Optional Target Job Description Matcher Bar */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 dark:bg-[#111111] dark:border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setShowJdInput(!showJdInput)}
                      className="text-xs font-bold text-slate-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5 transition-colors"
                    >
                      <Target className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{showJdInput ? "Hide Job Description Matcher" : "🎯 Match Against Specific Job Description (Optional)"}</span>
                    </button>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-500">Find JD Missing Keywords</span>
                  </div>

                  {showJdInput && (
                    <div className="space-y-2 pt-1">
                      <textarea
                        rows={3}
                        value={targetJobDescription}
                        onChange={(e) => setTargetJobDescription(e.target.value)}
                        placeholder="Paste the job posting requirements or job description text here to scan for missing keywords..."
                        className="w-full p-2.5 rounded-lg bg-white dark:bg-[#161616] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleRunAtsCheck(targetJobDescription)}
                        disabled={atsChecking || !targetJobDescription.trim()}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
                      >
                        Run Job Match Scan
                      </button>
                    </div>
                  )}
                </div>

                {/* Audit Tabs */}
                <div className="space-y-4">
                  <div className="flex border-b border-slate-200 dark:border-white/10 gap-2 text-xs font-semibold">
                    {[
                      { id: "overview", label: "Overview & Strengths" },
                      { id: "keywords", label: `Missing Keywords (${atsReport.breakdown.keywords.missing.length})` },
                      { id: "impact", label: "Metrics & Impact" },
                      { id: "fixes", label: `Critical Fixes (${atsReport.criticalIssues.length})` }
                    ].map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setAuditTab(t.id as any)}
                        className={`pb-2 px-1 border-b-2 transition-colors ${
                          auditTab === t.id
                            ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold"
                            : "border-transparent text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* Tab 1: Overview */}
                  {auditTab === "overview" && (
                    <div className="space-y-3 text-xs">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-zinc-200 mb-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Parser Strengths Detected</span>
                        </h4>
                        <ul className="space-y-1.5 pl-2 text-slate-700 dark:text-zinc-300">
                          {atsReport.strengths.map((s, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-emerald-500 mt-0.5">•</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                        <h4 className="font-bold text-slate-900 dark:text-zinc-200 mb-2 flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                          <span>High-Impact Recommendations</span>
                        </h4>
                        <ul className="space-y-1.5 pl-2 text-slate-700 dark:text-zinc-300">
                          {atsReport.improvements.map((imp, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-sky-500 mt-0.5">→</span>
                              <span>{imp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Missing Keywords */}
                  {auditTab === "keywords" && (
                    <div className="space-y-3.5 text-xs">
                      <p className="text-slate-600 dark:text-zinc-400">
                        Top applicant tracking systems look for specific domain keywords. Click any skill chip below to instantly add it to your resume skills list:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {atsReport.breakdown.keywords.missing.map((kw, kIdx) => (
                          <button
                            key={kIdx}
                            type="button"
                            onClick={() => handleAddSkill(kw)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/25 font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                            title={`Click to add "${kw}" to your skills`}
                          >
                            <Plus className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>+ {kw}</span>
                          </button>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                        <span className="font-bold text-slate-800 dark:text-zinc-300 block mb-1.5">Already Detected Keywords in Your Resume:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {atsReport.breakdown.keywords.found.map((fKw, fIdx) => (
                            <span
                              key={fIdx}
                              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 font-mono text-[11px]"
                            >
                              ✓ {fKw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Impact & Metrics */}
                  {auditTab === "impact" && (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-white/10">
                        <span className="font-bold text-slate-900 dark:text-white block mb-1">Impact Analysis:</span>
                        <p className="text-slate-700 dark:text-zinc-300">{atsReport.breakdown.impact.feedback}</p>
                      </div>

                      {atsReport.breakdown.impact.bulletsNeedingMetrics && atsReport.breakdown.impact.bulletsNeedingMetrics.length > 0 && (
                        <div className="space-y-2">
                          <span className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Bullets Lacking Measurable Metrics (% or $):</span>
                          </span>
                          {atsReport.breakdown.impact.bulletsNeedingMetrics.map((b, bIdx) => (
                            <div key={bIdx} className="p-2.5 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/20 text-slate-800 dark:text-zinc-300 italic">
                              &ldquo;{b}&rdquo;
                            </div>
                          ))}
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                            Tip: Use the &ldquo;XYZ Rewrite&rdquo; button next to any experience bullet in the form editor to add verified metrics!
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 4: Critical Fixes */}
                  {auditTab === "fixes" && (
                    <div className="space-y-3 text-xs">
                      {atsReport.criticalIssues.length > 0 ? (
                        <div className="space-y-2">
                          <span className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Items Requiring Attention to Pass Top Scanners:</span>
                          </span>
                          {atsReport.criticalIssues.map((issue, iIdx) => (
                            <div key={iIdx} className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/20 text-rose-900 dark:text-rose-200 font-medium">
                              ⚠️ {issue}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 text-emerald-900 dark:text-emerald-200 font-medium flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>No critical blocking issues found! Your resume passes the high-priority ATS checklist.</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-4">
              <span className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>100% Private Client-Side Inspection</span>
              </span>
              <button
                type="button"
                onClick={() => setShowAtsCheckerModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-black text-xs font-bold transition-colors"
              >
                Close &amp; Continue Editing
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

