'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Award,
  UserCheck,
  Gift,
  Star,
  Compass,
} from 'lucide-react';
import {
  ToolShell,
  StepHeader,
  FieldGroup,
  Input,
  Select,
  PrivacyNote,
  Badge,
} from '@/components/tool-shell';

interface ExamLimit {
  id: string;
  name: string;
  minAge: number;
  maxAge: number;
  defaultCutoffMonthDay: string;
}

const EXAM_PRESETS: ExamLimit[] = [
  { id: 'ssc-cgl', name: 'SSC CGL (Combined Graduate Level)', minAge: 18, maxAge: 32, defaultCutoffMonthDay: '08-01' },
  { id: 'ssc-chsl', name: 'SSC CHSL / MTS / GD', minAge: 18, maxAge: 27, defaultCutoffMonthDay: '08-01' },
  { id: 'upsc-cse', name: 'UPSC Civil Services (IAS / IPS / IFS)', minAge: 21, maxAge: 32, defaultCutoffMonthDay: '08-01' },
  { id: 'ibps-po', name: 'IBPS / SBI Bank PO', minAge: 20, maxAge: 30, defaultCutoffMonthDay: '04-01' },
  { id: 'ibps-clerk', name: 'IBPS / SBI Bank Clerk', minAge: 20, maxAge: 28, defaultCutoffMonthDay: '04-01' },
  { id: 'rrb-ntpc', name: 'Railway RRB NTPC / Group D', minAge: 18, maxAge: 33, defaultCutoffMonthDay: '07-01' },
  { id: 'nda', name: 'NDA (National Defence Academy)', minAge: 16.5, maxAge: 19.5, defaultCutoffMonthDay: '01-01' },
  { id: 'police-constable', name: 'State Police Constable', minAge: 18, maxAge: 25, defaultCutoffMonthDay: '01-01' },
  { id: 'police-si', name: 'State Police Sub-Inspector (SI)', minAge: 20, maxAge: 28, defaultCutoffMonthDay: '01-01' },
];

type ReservationCategory = 'gen' | 'obc' | 'sc-st' | 'pwd';

export default function AgeCalculatorPage() {
  const [dobString, setDobString] = useState<string>('2001-05-15');
  const [clientTodayIso, setClientTodayIso] = useState<string>('2026-01-01');
  const [asOnDateString, setAsOnDateString] = useState<string>('2026-01-01');

  useEffect(() => {
    const now = new Date();
    const localIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    setClientTodayIso(localIso);
    setAsOnDateString(localIso);
  }, []);

  // Category Relaxation
  const [category, setCategory] = useState<ReservationCategory>('gen');
  const [selectedExam, setSelectedExam] = useState<string>('ssc-cgl');

  // Calculations
  const calculation = useMemo(() => {
    if (!dobString || !asOnDateString) return null;

    const dob = new Date(`${dobString}T00:00:00`);
    const asOn = new Date(`${asOnDateString}T00:00:00`);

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
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bornDay = daysOfWeek[dob.getDay()];

    // Next Birthday countdown (seeded deterministically until mounted effect sets real today)
    const today = new Date(`${clientTodayIso}T00:00:00`);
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
    let zodiac = 'Aries';
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) zodiac = 'Aries';
    else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) zodiac = 'Taurus';
    else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) zodiac = 'Gemini';
    else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) zodiac = 'Cancer';
    else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) zodiac = 'Leo';
    else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) zodiac = 'Virgo';
    else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) zodiac = 'Libra';
    else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) zodiac = 'Scorpio';
    else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) zodiac = 'Sagittarius';
    else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) zodiac = 'Capricorn';
    else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) zodiac = 'Aquarius';
    else zodiac = 'Pisces';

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
  }, [dobString, asOnDateString, clientTodayIso]);

  // Exam eligibility check
  const examEligibility = useMemo(() => {
    if (!calculation) return null;
    const exam = EXAM_PRESETS.find((e) => e.id === selectedExam) || EXAM_PRESETS[0];

    let relaxationYears = 0;
    if (category === 'obc') relaxationYears = 3;
    else if (category === 'sc-st') relaxationYears = 5;
    else if (category === 'pwd') relaxationYears = 10;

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

  const currentYear = Number(clientTodayIso.slice(0, 4)) || 2026;
  const todayStr = clientTodayIso;

  const setCutoffToCurrentYear = (monthDay: string) => {
    setAsOnDateString(`${currentYear}-${monthDay}`);
  };

  const cutoffPresets = [
    { label: 'Today', date: todayStr },
    { label: '1st August (SSC / UPSC)', date: `${currentYear}-08-01`, monthDay: '08-01' },
    { label: '1st January (Defence / Police)', date: `${currentYear}-01-01`, monthDay: '01-01' },
    { label: '1st April (Banking IBPS)', date: `${currentYear}-04-01`, monthDay: '04-01' },
  ];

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
        { label: 'Govt Job Age Calculator' },
      ]}
      eyebrow="CAREER TOOL · ELIGIBILITY CALCULATOR"
      title="Govt Job Age Calculator."
      italicTitleWord="Calculator."
      description="Calculate your precise age in years, months, and days on any recruitment cut-off date and verify SSC, UPSC, IBPS, Railway, and Police eligibility with OBC, SC/ST, and PwD relaxation."
      icon={<Calendar className="w-7 h-7 text-[var(--text)]" />}
      iconBgColor="var(--art-marigold)"
      processingMode="client"
      badges={[
        { label: 'Exact Cut-Off Math', variant: 'success' },
        { label: 'OBC • SC/ST • PwD Relaxation', variant: 'neutral' },
      ]}
      workspace={
        <div className="space-y-6">
          {/* Input Card */}
          <div
            className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <StepHeader
              step={1}
              title="Enter Birth Date, Cut-Off & Category"
              subtitle="Check exact calendar age against official notification cut-off dates"
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {/* Date of birth */}
              <FieldGroup
                label="Date of Birth (10th Marksheet)"
                htmlFor="age-dob-input"
                action={<Calendar className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />}
              >
                <Input
                  id="age-dob-input"
                  type="date"
                  value={dobString}
                  onChange={(e) => setDobString(e.target.value)}
                  style={inputStyle}
                />
              </FieldGroup>

              {/* Age As On Cut-Off Date */}
              <FieldGroup
                label="Age As On (Cut-Off Date)"
                htmlFor="age-cutoff-input"
                action={<Clock className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />}
              >
                <Input
                  id="age-cutoff-input"
                  type="date"
                  value={asOnDateString}
                  onChange={(e) => setAsOnDateString(e.target.value)}
                  style={inputStyle}
                />
              </FieldGroup>

              {/* Reservation Category */}
              <FieldGroup
                label="Reservation Category"
                htmlFor="age-category-select"
                action={<Award className="h-4 w-4 text-[var(--warning)]" aria-hidden="true" />}
              >
                <Select
                  id="age-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReservationCategory)}
                  style={inputStyle}
                >
                  <option value="gen">General / EWS (No age relaxation)</option>
                  <option value="obc">OBC Non-Creamy Layer (+3 Years Relaxation)</option>
                  <option value="sc-st">SC / ST (+5 Years Relaxation)</option>
                  <option value="pwd">PwD Candidates (+10 Years Relaxation)</option>
                </Select>
              </FieldGroup>
            </div>

            {/* Quick Cut-Off Buttons */}
            <div className="pt-4 border-t border-[var(--border-soft)] flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[var(--text-2)] font-semibold mr-1">
                Quick Cut-Off Presets:
              </span>
              {cutoffPresets.map((preset) => {
                const isSelected = asOnDateString === preset.date;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      if (preset.monthDay) {
                        setCutoffToCurrentYear(preset.monthDay);
                      } else {
                        setAsOnDateString(preset.date);
                      }
                    }}
                    aria-pressed={isSelected}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--text)]'
                        : 'bg-[var(--surface-2)] border-[var(--border-soft)] text-[var(--text-2)] hover:border-[var(--border)] hover:text-[var(--text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <PrivacyNote
              runsInBrowser={true}
              customText="100% Private & Client-side: No dates or personal data are stored or sent anywhere. Calculations run locally in your browser."
            />
          </div>

          {/* Calculation Results */}
          {calculation ? (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              {/* Primary Age Metrics (Left 7 Cols) */}
              <div
                className="lg:col-span-7 space-y-5 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 min-w-0"
                style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
              >
                <div>
                  <span className="text-xs font-semibold font-mono text-[var(--accent)] uppercase tracking-wider">
                    Calculated Result as on {asOnDateString}
                  </span>

                  {/* Big Age Callout */}
                  <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-black font-mono text-[var(--text)]">
                        {calculation.years}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-2)]">Years</span>
                    </div>
                    <span className="text-2xl text-[var(--text-3)] font-light">,</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-black font-mono text-[var(--accent)]">
                        {calculation.months}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-2)]">Months</span>
                    </div>
                    <span className="text-2xl text-[var(--text-3)] font-light">,</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl font-black font-mono text-[var(--success)]">
                        {calculation.days}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-2)]">Days</span>
                    </div>
                  </div>
                </div>

                {/* Breakdown Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-xs text-[var(--text-2)] font-medium">Total Months</p>
                    <p className="mt-1 text-base sm:text-lg font-bold font-mono text-[var(--text)]">
                      {calculation.totalMonths.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-xs text-[var(--text-2)] font-medium">Total Weeks</p>
                    <p className="mt-1 text-base sm:text-lg font-bold font-mono text-[var(--text)]">
                      {calculation.totalWeeks.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-xs text-[var(--text-2)] font-medium">Total Days</p>
                    <p className="mt-1 text-base sm:text-lg font-bold font-mono text-[var(--accent)]">
                      {calculation.totalDays.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3 text-center">
                    <p className="text-xs text-[var(--text-2)] font-medium">Total Hours</p>
                    <p className="mt-1 text-base sm:text-lg font-bold font-mono text-[var(--success)]">
                      {calculation.totalHours.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Extra Insights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 flex items-center gap-2.5">
                    <Compass className="h-4 w-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="text-[var(--text-3)] block text-xs">Born on a</span>
                      <span className="font-semibold text-[var(--text)]">{calculation.bornDay}</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 flex items-center gap-2.5">
                    <Gift className="h-4 w-4 text-[var(--success)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="text-[var(--text-3)] block text-xs">Next Birthday in</span>
                      <span className="font-semibold text-[var(--text)]">
                        {calculation.daysToNextBday} Days ({calculation.nextBdayDay})
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-3.5 flex items-center gap-2.5">
                    <Star className="h-4 w-4 text-[var(--warning)] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="text-[var(--text-3)] block text-xs">Zodiac Sign</span>
                      <span className="font-semibold text-[var(--text)]">{calculation.zodiac}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Exam Eligibility Verdict (Right 5 Cols) */}
              <div
                className="lg:col-span-5 space-y-5 rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 min-w-0"
                style={{ boxShadow: '5px 5px 0 var(--shadow-hard)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[var(--text)] flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Exam Eligibility Verifier</span>
                  </h2>
                  <Badge variant="neutral" size="sm">
                    {category.toUpperCase()}
                  </Badge>
                </div>

                <FieldGroup label="Select Exam to Test" htmlFor="exam-preset-select">
                  <Select
                    id="exam-preset-select"
                    value={selectedExam}
                    onChange={(e) => setSelectedExam(e.target.value)}
                    style={inputStyle}
                  >
                    {EXAM_PRESETS.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </Select>
                </FieldGroup>

                {examEligibility && (
                  <div className="space-y-4">
                    {/* Status Banner */}
                    <div
                      role="status"
                      aria-live="polite"
                      className={`rounded-xl p-4 border-[1.5px] flex items-start gap-3 ${
                        examEligibility.isEligible
                          ? 'bg-[var(--success-soft)] border-[var(--success)] text-[var(--text)]'
                          : 'bg-[var(--danger-soft)] border-[var(--danger)] text-[var(--text)]'
                      }`}
                    >
                      {examEligibility.isEligible ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--success)] shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-5 w-5 text-[var(--danger)] shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <div>
                        <h3
                          className={`text-sm font-bold ${
                            examEligibility.isEligible ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                          }`}
                        >
                          {examEligibility.isEligible ? 'ELIGIBLE TO APPLY' : 'NOT ELIGIBLE'}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-2)]">
                          {examEligibility.isEligible
                            ? `Your age is ${calculation.years}y ${calculation.months}m, which is within the allowed bracket of ${examEligibility.exam.minAge} to ${examEligibility.effectiveMaxAge} years.`
                            : examEligibility.isUnderage
                            ? `You are under-aged for this exam. Minimum age required is ${examEligibility.exam.minAge} years.`
                            : `You have crossed the upper age limit of ${examEligibility.effectiveMaxAge} years.`}
                        </p>
                      </div>
                    </div>

                    {/* Criteria specs */}
                    <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--surface-2)] p-4 space-y-2.5 text-xs">
                      <div className="flex justify-between gap-2 text-[var(--text-2)]">
                        <span>Standard General Age:</span>
                        <span className="text-[var(--text)] font-mono font-semibold">
                          {examEligibility.exam.minAge} – {examEligibility.exam.maxAge} Years
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 text-[var(--text-2)]">
                        <span>Category Age Relaxation:</span>
                        <span className="text-[var(--accent)] font-mono font-semibold">
                          +{examEligibility.relaxationYears} Years
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 text-[var(--text)] border-t border-[var(--border-soft)] pt-2.5 font-semibold">
                        <span>Your Upper Age Limit:</span>
                        <span className="text-[var(--success)] font-bold font-mono">
                          {examEligibility.effectiveMaxAge} Years
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="rounded-xl border-[1.5px] border-[var(--warning)] bg-[var(--warning-soft)] p-4 text-xs sm:text-sm font-medium text-[var(--text)] flex items-center gap-2.5"
            >
              <AlertCircle className="h-4 w-4 text-[var(--warning)] shrink-0" aria-hidden="true" />
              <span>
                Please enter a valid Date of Birth that is earlier than the &quot;Age As On&quot; cut-off date.
              </span>
            </div>
          )}
        </div>
      }
      whyUseTitle="Accurate Government Exam Age Verification"
      whyUseIntro="Recruitment boards strictly verify age down to the calendar day against official notification cut-off clauses. Confirm exact age and reservation relaxations before applying."
      whyUseFeatures={[
        {
          title: 'Exact Cut-Off Date Calculation',
          description:
            'Calculates precise years, months, and days down to the exact day against official recruitment notification cut-off dates.',
        },
        {
          title: 'Category Relaxation Support',
          description:
            'Automatically factors in Government of India age relaxation for OBC (+3 yrs), SC/ST (+5 yrs), and PwD (+10 yrs) applicants.',
        },
        {
          title: 'Popular Exam Presets',
          description:
            'Pre-loaded with official age brackets for SSC CGL, CHSL, UPSC Civil Services, IBPS Bank PO, NDA, and State Police.',
        },
      ]}
      idealWorkflowsTitle="Ideal Recruitment Workflows"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'SSC & UPSC Cut-Off Verification',
          description:
            'Check your 10th matriculation birth date against 1st August or 1st January notification cut-offs with zero manual calendar mistakes.',
        },
        {
          title: 'Reservation & PwD Age Planning',
          description:
            'Preview extended upper age ceilings across General/EWS, OBC Non-Creamy Layer, SC/ST, and PwD categories immediately.',
        },
        {
          title: 'Banking, Defence & Police Forms',
          description:
            'Verify IBPS PO/Clerk (1st April), NDA (16.5–19.5 yrs), Railway RRB, and State SI/Constable eligibility limits side by side.',
        },
      ]}
      faqs={[
        {
          question: "What is an 'Age As On' date in government recruitment exams?",
          answer:
            "The 'Age As On' date is the reference cut-off date decided by the exam commission (e.g., 1st August or 1st January of the exam year). Your age on that exact day determines whether you qualify under the minimum and maximum age criteria.",
        },
        {
          question: 'How does category age relaxation work?',
          answer:
            'According to central government recruitment norms: OBC candidates receive a 3-year relaxation above the general upper age limit; SC/ST candidates receive a 5-year relaxation; and PwD (Persons with Disabilities) receive a 10-year relaxation.',
        },
        {
          question: 'Which certificate is used as proof of date of birth?',
          answer:
            'Government recruitment portals and document verification committees exclusively accept the Date of Birth mentioned on your 10th Class (Matriculation/Secondary School Examination) certificate or marksheet.',
        },
      ]}
      relatedToolIds={['exam-photo-resizer', 'passport-photo-maker', 'doc-to-pdf']}
    />
  );
}
