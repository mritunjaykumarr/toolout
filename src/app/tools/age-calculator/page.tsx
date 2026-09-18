"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar, CheckCircle2, XCircle, AlertCircle, Clock,
  Sparkles, Award, ShieldCheck, ArrowRight, UserCheck,
  Zap, Gift, Star, Compass
} from "lucide-react";
import confetti from "canvas-confetti";
import ToolPageWrapper, { type ToolStep, type ToolFeature, type ToolFaq, type RelatedTool } from "@/components/ToolPageWrapper";

interface ExamLimit {
  id: string;
  name: string;
  minAge: number;
  maxAge: number;
  defaultCutoffMonthDay: string; // e.g. "08-01"
}

const EXAM_PRESETS: ExamLimit[] = [
  { id: "ssc-cgl", name: "SSC CGL (Combined Graduate Level)", minAge: 18, maxAge: 32, defaultCutoffMonthDay: "08-01" },
  { id: "ssc-chsl", name: "SSC CHSL / MTS / GD", minAge: 18, maxAge: 27, defaultCutoffMonthDay: "08-01" },
  { id: "upsc-cse", name: "UPSC Civil Services (IAS / IPS / IFS)", minAge: 21, maxAge: 32, defaultCutoffMonthDay: "08-01" },
  { id: "ibps-po", name: "IBPS / SBI Bank PO", minAge: 20, maxAge: 30, defaultCutoffMonthDay: "04-01" },
  { id: "ibps-clerk", name: "IBPS / SBI Bank Clerk", minAge: 20, maxAge: 28, defaultCutoffMonthDay: "04-01" },
  { id: "rrb-ntpc", name: "Railway RRB NTPC / Group D", minAge: 18, maxAge: 33, defaultCutoffMonthDay: "07-01" },
  { id: "nda", name: "NDA (National Defence Academy)", minAge: 16.5, maxAge: 19.5, defaultCutoffMonthDay: "01-01" },
  { id: "police-constable", name: "State Police Constable", minAge: 18, maxAge: 25, defaultCutoffMonthDay: "01-01" },
  { id: "police-si", name: "State Police Sub-Inspector (SI)", minAge: 20, maxAge: 28, defaultCutoffMonthDay: "01-01" },
];

export default function AgeCalculatorPage() {
  const [dobString, setDobString] = useState<string>("2001-05-15");
  const [asOnDateString, setAsOnDateString] = useState<string>(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  });

  // Category Relaxation
  const [category, setCategory] = useState<"gen" | "obc" | "sc-st" | "pwd">("gen");
  const [selectedExam, setSelectedExam] = useState<string>("ssc-cgl");

  // Calculations
  const calculation = useMemo(() => {
    if (!dobString || !asOnDateString) return null;

    const dob = new Date(dobString);
    const asOn = new Date(asOnDateString);

    if (isNaN(dob.getTime()) || isNaN(asOn.getTime()) || asOn < dob) {
      return null;
    }

    // Exact Years, Months, Days
    let years = asOn.getFullYear() - dob.getFullYear();
    let months = asOn.getMonth() - dob.getMonth();
    let days = asOn.getDate() - dob.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthLastDay = new Date(asOn.getFullYear(), asOn.getMonth(), 0).getDate();
      days += prevMonthLastDay;
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const diffMs = asOn.getTime() - dob.getTime();
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const totalHours = totalDays * 24;

    // Day of birth
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const bornDay = daysOfWeek[dob.getDay()];

    // Next Birthday countdown
    const today = new Date();
    let nextBdayYear = today.getFullYear();
    const thisYearBday = new Date(nextBdayYear, dob.getMonth(), dob.getDate());
    if (thisYearBday < today) {
      nextBdayYear += 1;
    }
    const nextBday = new Date(nextBdayYear, dob.getMonth(), dob.getDate());
    const msToNextBday = nextBday.getTime() - today.getTime();
    const daysToNextBday = Math.ceil(msToNextBday / (1000 * 60 * 60 * 24));
    const nextBdayDay = daysOfWeek[nextBday.getDay()];

    // Astrological Western Zodiac
    const month = dob.getMonth() + 1;
    const day = dob.getDate();
    let zodiac = "Aries";
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) zodiac = "Aries ♈";
    else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) zodiac = "Taurus ♉";
    else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) zodiac = "Gemini ♊";
    else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) zodiac = "Cancer ♋";
    else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) zodiac = "Leo ♌";
    else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) zodiac = "Virgo ♍";
    else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) zodiac = "Libra ♎";
    else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) zodiac = "Scorpio ♏";
    else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) zodiac = "Sagittarius ♐";
    else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) zodiac = "Capricorn ♑";
    else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) zodiac = "Aquarius ♒";
    else zodiac = "Pisces ♓";

    return {
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths,
      totalHours,
      bornDay,
      daysToNextBday,
      nextBdayDay,
      zodiac,
      decimalAge: years + months / 12 + days / 365.25,
    };
  }, [dobString, asOnDateString]);

  // Exam eligibility check
  const examEligibility = useMemo(() => {
    if (!calculation) return null;
    const exam = EXAM_PRESETS.find((e) => e.id === selectedExam) || EXAM_PRESETS[0];

    let relaxationYears = 0;
    if (category === "obc") relaxationYears = 3;
    else if (category === "sc-st") relaxationYears = 5;
    else if (category === "pwd") relaxationYears = 10;

    const effectiveMaxAge = exam.maxAge + relaxationYears;
    const age = calculation.decimalAge;

    const isEligible = age >= exam.minAge && age <= effectiveMaxAge;
    const isUnderage = age < exam.minAge;
    const isOverage = age > effectiveMaxAge;

    return {
      exam,
      relaxationYears,
      effectiveMaxAge,
      isEligible,
      isUnderage,
      isOverage,
      remainingYears: (effectiveMaxAge - age).toFixed(1),
    };
  }, [calculation, selectedExam, category]);

  const setCutoffToCurrentYear = (monthDay: string) => {
    const yr = new Date().getFullYear();
    setAsOnDateString(`${yr}-${monthDay}`);
  };

  const steps: ToolStep[] = [
    {
      step: 1,
      title: "Enter Your Date of Birth",
      desc: "Select your exact birth date as stated on your 10th Class / Matriculation certificate.",
    },
    {
      step: 2,
      title: "Set 'Age As On' Cut-Off Date",
      desc: "Pick the official cut-off date mentioned in the recruitment notification (e.g. 01 Aug 2026).",
    },
    {
      step: 3,
      title: "Instant Eligibility Verdict",
      desc: "Get exact years, months, and days, plus immediate eligibility status with category age relaxation.",
    },
  ];

  const features: ToolFeature[] = [
    {
      icon: Calendar,
      title: "Exact Cut-Off Date Calculation",
      desc: "Calculates precise age down to the exact day against official notification cut-off dates.",
    },
    {
      icon: Award,
      title: "Category Relaxation Support",
      desc: "Automatically factors in Government of India age relaxation for OBC (+3 yrs), SC/ST (+5 yrs), and PwD (+10 yrs).",
    },
    {
      icon: ShieldCheck,
      title: "Popular Exam Presets",
      desc: "Pre-loaded with official age brackets for SSC CGL, CHSL, UPSC Civil Services, IBPS Bank PO, NDA, and State Police.",
    },
    {
      icon: Gift,
      title: "Next Birthday & Day of Birth",
      desc: "Shows what day of the week you were born and exact countdown to your upcoming birthday.",
    },
  ];

  const relatedTools: RelatedTool[] = [
    {
      title: "Govt Exam Photo & Signature Resizer",
      desc: "Compress exam photos to 20-50 KB and add Candidate Name & Date (DOP) stamp.",
      path: "/tools/exam-photo-resizer",
      badge: "Trending",
    },
    {
      title: "Passport Photo Grid Sheet",
      desc: "Generate 8 passport photos on 4x6 photo paper with scissor cutting guidelines.",
      path: "/tools/passport-photo-maker",
      badge: "Popular",
    },
    {
      title: "Document to 100/200KB PDF",
      desc: "Merge marksheet and Aadhaar card into a single lightweight PDF.",
      path: "/tools/doc-to-pdf",
      badge: "New",
    },
  ];

  const faqs: ToolFaq[] = [
    {
      q: "What is an 'Age As On' date in government recruitment exams?",
      a: "The 'Age As On' date is the reference cut-off date decided by the exam commission (e.g., 1st August or 1st January of the exam year). Your age on that exact day determines whether you qualify under the minimum and maximum age criteria.",
    },
    {
      q: "How does category age relaxation work?",
      a: "According to central government recruitment norms: OBC candidates receive a 3-year relaxation above the general upper age limit; SC/ST candidates receive a 5-year relaxation; and PwD (Persons with Disabilities) receive a 10-year relaxation.",
    },
    {
      q: "Which certificate is used as proof of date of birth?",
      a: "Government recruitment portals and document verification committees exclusively accept the Date of Birth mentioned on your 10th Class (Matriculation/Secondary School Examination) certificate or marksheet.",
    },
  ];

  return (
    <ToolPageWrapper
      toolName="Govt Job Age Eligibility Calculator"
      categoryName="Career & Exams"
      tagline="Exact Years, Months, Days & Category Relaxation Checker"
      description="Calculate your precise age as on any recruitment cut-off date. Verify eligibility for SSC CGL, UPSC Civil Services, Banking (IBPS/SBI), Railway, and Police recruitment with automatic OBC, SC/ST, and PwD age relaxation."
      privacyNote="No dates or personal data are stored or sent anywhere. Calculations run 100% locally in your browser."
      steps={steps}
      features={features}
      relatedTools={relatedTools}
      faqs={faqs}
    >
      <div className="space-y-6">
        {/* Input Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 shadow-xs">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Date of birth */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                Date of Birth (as per 10th marksheet)
              </label>
              <input
                type="date"
                value={dobString}
                onChange={(e) => setDobString(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>

            {/* Age As On Cut-Off Date */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Age As On (Recruitment Cut-Off Date)
              </label>
              <input
                type="date"
                value={asOnDateString}
                onChange={(e) => setAsOnDateString(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>

            {/* Reservation Category */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                Candidate Reservation Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              >
                <option value="gen" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">General / EWS (No age relaxation)</option>
                <option value="obc" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">OBC Non-Creamy Layer (+3 Years Relaxation)</option>
                <option value="sc-st" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">SC / ST (+5 Years Relaxation)</option>
                <option value="pwd" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">PwD Candidates (+10 Years Relaxation)</option>
              </select>
            </div>
          </div>

          {/* Quick Cut-Off Buttons */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Quick Cut-Off Presets:</span>
            <button
              type="button"
              onClick={() => {
                const today = new Date().toISOString().split("T")[0];
                setAsOnDateString(today);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setCutoffToCurrentYear("08-01")}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            >
              1st August (SSC / UPSC)
            </button>
            <button
              type="button"
              onClick={() => setCutoffToCurrentYear("01-01")}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            >
              1st January (Defence / Police)
            </button>
            <button
              type="button"
              onClick={() => setCutoffToCurrentYear("04-01")}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            >
              1st April (Banking IBPS)
            </button>
          </div>
        </div>

        {/* Calculation Results Card */}
        {calculation ? (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Primary Age Metrics (Left 7 Cols) */}
            <div className="lg:col-span-7 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <div>
                <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                  Calculated Result as on {asOnDateString}
                </span>
                {/* Big Age Callout */}
                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl sm:text-5xl font-black text-white">{calculation.years}</span>
                    <span className="text-sm font-semibold text-slate-400">Years</span>
                  </div>
                  <span className="text-2xl text-slate-600 font-light">,</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl sm:text-5xl font-black text-sky-400">{calculation.months}</span>
                    <span className="text-sm font-semibold text-slate-400">Months</span>
                  </div>
                  <span className="text-2xl text-slate-600 font-light">,</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl sm:text-5xl font-black text-emerald-400">{calculation.days}</span>
                    <span className="text-sm font-semibold text-slate-400">Days</span>
                  </div>
                </div>
              </div>

              {/* Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-center">
                  <p className="text-[11px] text-slate-400">Total Months</p>
                  <p className="mt-1 text-base sm:text-lg font-bold text-white">{calculation.totalMonths.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-center">
                  <p className="text-[11px] text-slate-400">Total Weeks</p>
                  <p className="mt-1 text-base sm:text-lg font-bold text-white">{calculation.totalWeeks.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-center">
                  <p className="text-[11px] text-slate-400">Total Days</p>
                  <p className="mt-1 text-base sm:text-lg font-bold text-sky-400">{calculation.totalDays.toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-center">
                  <p className="text-[11px] text-slate-400">Total Hours</p>
                  <p className="mt-1 text-base sm:text-lg font-bold text-emerald-400">{calculation.totalHours.toLocaleString()}</p>
                </div>
              </div>

              {/* Extra Fun Insights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                <div className="rounded-xl border border-slate-800/80 bg-slate-800/30 p-3 flex items-center gap-2.5">
                  <Compass className="h-4 w-4 text-sky-400 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Born on a</span>
                    <span className="font-semibold text-white">{calculation.bornDay}</span>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800/80 bg-slate-800/30 p-3 flex items-center gap-2.5">
                  <Gift className="h-4 w-4 text-rose-400 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Next Birthday in</span>
                    <span className="font-semibold text-white">{calculation.daysToNextBday} Days ({calculation.nextBdayDay})</span>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800/80 bg-slate-800/30 p-3 flex items-center gap-2.5">
                  <Star className="h-4 w-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">Zodiac Sign</span>
                    <span className="font-semibold text-white">{calculation.zodiac}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Exam Eligibility Verdict (Right 5 Cols) */}
            <div className="lg:col-span-5 space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-sky-400" />
                  Exam Eligibility Verifier
                </h3>
              </div>

              <div>
                <label className="text-xs text-slate-600 dark:text-slate-400">Select Exam to Test:</label>
                <select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                >
                  {EXAM_PRESETS.map((e) => (
                    <option key={e.id} value={e.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>

              {examEligibility && (
                <div className="space-y-4">
                  {/* Status Banner */}
                  <div
                    className={`rounded-xl p-4 border flex items-start gap-3 ${
                      examEligibility.isEligible
                        ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-200"
                        : "bg-rose-950/40 border-rose-500/50 text-rose-200"
                    }`}
                  >
                    {examEligibility.isEligible ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="text-sm font-bold">
                        {examEligibility.isEligible ? "ELIGIBLE TO APPLY ✅" : "NOT ELIGIBLE ❌"}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed opacity-90">
                        {examEligibility.isEligible
                          ? `Your age is ${calculation.years}y ${calculation.months}m, which is within the allowed bracket of ${examEligibility.exam.minAge} to ${examEligibility.effectiveMaxAge} years.`
                          : examEligibility.isUnderage
                          ? `You are under-aged for this exam. Minimum age required is ${examEligibility.exam.minAge} years.`
                          : `You have crossed the upper age limit of ${examEligibility.effectiveMaxAge} years.`}
                      </p>
                    </div>
                  </div>

                  {/* Criteria specs */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Standard General Age:</span>
                      <span className="text-white font-mono">{examEligibility.exam.minAge} – {examEligibility.exam.maxAge} Years</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Category Age Relaxation:</span>
                      <span className="text-sky-400 font-mono">+{examEligibility.relaxationYears} Years</span>
                    </div>
                    <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-2 font-medium">
                      <span>Your Upper Age Limit:</span>
                      <span className="text-emerald-400 font-bold font-mono">{examEligibility.effectiveMaxAge} Years</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-900/50 bg-amber-950/20 p-4 text-xs text-amber-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Please enter a valid Date of Birth that is earlier than the &quot;Age As On&quot; cut-off date.</span>
          </div>
        )}
      </div>
    </ToolPageWrapper>
  );
}
