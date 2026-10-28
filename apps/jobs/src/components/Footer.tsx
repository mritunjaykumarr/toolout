import Link from "next/link";
import { Briefcase, ShieldCheck } from "lucide-react";
import { Container } from "./ui/Container";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 py-12 text-slate-600 dark:text-slate-400">
      <Container size="xl">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-10">
          {/* Brand and Description */}
          <div className="md:col-span-2 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Briefcase className="h-4 w-4" />
              </div>
              <span className="tracking-tight">
                Tool<span className="text-blue-600 dark:text-blue-400">Out</span> Jobs
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-sm text-slate-500 dark:text-slate-400">
              A transparent, high-trust recruitment portal connecting job seekers with
              verified employers. Built on candidate privacy and verifiable applications.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Verified Employers & No Dark Patterns</span>
            </div>
          </div>

          {/* Candidates */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Candidates
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/jobs" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Explore Jobs
                </Link>
              </li>
              <li>
                <Link href="/companies" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Browse Companies
                </Link>
              </li>
              <li>
                <Link href="/candidate" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Candidate Dashboard
                </Link>
              </li>
              <li>
                <a
                  href="https://toolout.online"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1"
                >
                  Free ATS Resume Builder
                </a>
              </li>
            </ul>
          </div>

          {/* Employers */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Employers
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/employer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Post a Vacancy
                </Link>
              </li>
              <li>
                <Link href="/employer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Employer Verification
                </Link>
              </li>
              <li>
                <Link href="/employer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Hiring Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal and Privacy */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Trust & Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="https://toolout.online/privacy" target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="https://toolout.online/terms" target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="https://toolout.online/contact" target="_blank" rel="noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Report Suspicious Job
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 mt-8 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © 2026 ToolOut Jobs. Part of the ToolOut ecosystem.
          </p>
          <p className="flex items-center gap-1">
            Built with modern standards & reliability
          </p>
        </div>
      </Container>
    </footer>
  );
}
