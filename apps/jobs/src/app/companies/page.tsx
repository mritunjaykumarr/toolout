import type { Metadata } from "next";
import Link from "next/link";
import { Container, Card, Badge, Button } from "@/components/ui";
import {
  Building2,
  ExternalLink,
  Briefcase,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Globe,
} from "lucide-react";
import { getCompanies } from "@/lib/jobs/repository";

export const metadata: Metadata = {
  title: "Companies & Verified Employers | ToolOut Jobs",
  description:
    "Explore verified hiring partners, MNCs, corporate enterprises, and startups actively recruiting across all industries on ToolOut Jobs.",
};

export default async function CompaniesPage() {
  const companies = await getCompanies();

  return (
    <div className="py-8 md:py-12 bg-slate-50/50 dark:bg-slate-950 min-h-screen">
      <Container size="xl">
        {/* Header */}
        <div className="mb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Building2 className="w-3.5 h-3.5" />
            <span>Company Directory & Verified Employers</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Verified Organizations & Hiring Partners
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            Explore trusted global enterprises, Indian MNCs, startups, and public-sector organizations.
            Discover open positions, verified company career portals, and direct 1-Click apply opportunities.
          </p>
        </div>

        {/* Company Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <Card
              key={company.id}
              className="p-6 flex flex-col justify-between hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-900 transition-all duration-200 group"
            >
              <div className="space-y-4">
                {/* Header: Logo, Name, Verification */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center p-2 flex-shrink-0 overflow-hidden font-bold text-slate-700 dark:text-slate-200">
                      {company.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={company.logo_url}
                          alt={company.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Building2 className="w-7 h-7 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                        {company.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {company.industry || "Enterprise & Services"}
                      </p>
                    </div>
                  </div>

                  {company.verification_status === "verified" && (
                    <Badge variant="success" className="text-[10px] py-0.5 gap-1 flex-shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                      Verified
                    </Badge>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {company.description || `Leading organization hiring on ToolOut Jobs.`}
                </p>

                {/* Info Chips */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  {company.headquarters && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {company.headquarters}
                    </span>
                  )}
                  {company.company_size && (
                    <span>• {company.company_size}</span>
                  )}
                </div>
              </div>

              {/* Footer: Open Vacancies & Actions */}
              <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  {company.activeJobCount} {company.activeJobCount === 1 ? "Open Role" : "Open Roles"}
                </span>

                <div className="flex items-center gap-2">
                  {company.website_url && (
                    <a
                      href={company.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                      title="Visit official website"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}

                  <Link href={`/jobs?company=${encodeURIComponent(company.name)}`}>
                    <Button variant="outline" size="sm" className="gap-1 text-xs font-semibold group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
                      View Jobs
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </div>
  );
}
