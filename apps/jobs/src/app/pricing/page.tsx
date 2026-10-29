import type { Metadata } from "next";
import Link from "next/link";
import { Container, Card, Badge, Button } from "@/components/ui";
import { EMPLOYER_PLANS } from "@/lib/billing/plans";
import { Check, Sparkles, ShieldCheck, Zap, HelpCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Employer Hiring Plans & Pricing | ToolOut Jobs",
  description:
    "Transparent employer pricing for tech talent recruitment. Promote vacancies with featured placement or post free listings.",
};

export default function PricingPage() {
  return (
    <div className="py-12 sm:py-16">
      <Container className="space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Badge variant="accent" className="px-3 py-1 text-xs">
            Employer Pricing & Growth
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Hire qualified talent faster with transparent pricing
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            No hidden platform fees. Choose standard listings or boost visibility with featured placement across the ToolOut network.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pt-4">
          {EMPLOYER_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`flex flex-col justify-between p-6 sm:p-8 relative ${
                plan.isPopular
                  ? "border-blue-500 shadow-xl shadow-blue-500/10 ring-2 ring-blue-500/20"
                  : ""
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-blue-600 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
                    Most Popular
                  </span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                  {plan.isPopular && <Sparkles className="h-5 w-5 text-blue-500" />}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[32px]">{plan.tagline}</p>

                <div className="my-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                      ${plan.price}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      / {plan.period}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8 border-t border-slate-100 dark:border-slate-800/80 pt-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link href={plan.href} className="block">
                  <Button
                    variant={plan.isPopular ? "primary" : "secondary"}
                    className="w-full justify-center text-sm py-2.5 font-medium"
                  >
                    {plan.ctaLabel}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>

        {/* Candidate Trust Invariant Callout */}
        <div className="rounded-2xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  100% Free & Transparent for Job Seekers
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ToolOut Jobs never charges candidates for applying, testing skills, or downloading resumes. All sponsored postings are clearly labelled.
                </p>
              </div>
            </div>
            <Link href="/jobs">
              <Button variant="secondary" className="text-xs shrink-0 whitespace-nowrap">
                Browse Public Jobs
              </Button>
            </Link>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-2xl mx-auto space-y-6 pt-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white text-center">
            Frequently Asked Questions
          </h3>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-white/50 dark:bg-slate-900/50">
              <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center gap-2">
                <Zap className="h-4 w-4 text-blue-500" /> What makes a &quot;Featured&quot; vacancy different?
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Featured listings appear pinned at the very top of search results and category filters with a distinctive highlight, attracting 3–5x more views and qualified applications.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-white/50 dark:bg-slate-900/50">
              <h5 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-blue-500" /> How does employer verification work?
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                To protect candidates from spam, every employer account must register with a corporate business email. ToolOut moderators review and verify organizations before job postings appear publicly.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

