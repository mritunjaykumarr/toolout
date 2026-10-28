import Link from "next/link";
import { Container, Button, Card, Badge } from "@/components/ui";
import {
  Search,
  MapPin,
  Briefcase,
  Building,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

// Featured categories sample data
const POPULAR_CATEGORIES = [
  { name: "Frontend Development", count: "120+ jobs", icon: "💻" },
  { name: "Backend & Systems", count: "95+ jobs", icon: "⚙️" },
  { name: "Full Stack Engineering", count: "140+ jobs", icon: "🚀" },
  { name: "Product Design (UI/UX)", count: "60+ jobs", icon: "🎨" },
  { name: "Data Science & AI", count: "80+ jobs", icon: "🧠" },
  { name: "DevOps & Cloud", count: "55+ jobs", icon: "☁️" },
  { name: "Product Management", count: "45+ jobs", icon: "📊" },
  { name: "Sales & Marketing", count: "70+ jobs", icon: "📈" },
];

// Curated sample jobs for Phase 01 showcase (clearly documented as preview data)
const SAMPLE_FEATURED_JOBS = [
  {
    id: "sample-1",
    title: "Senior Full Stack Engineer",
    company: "ToolOut Systems",
    location: "Remote / Hybrid",
    workMode: "Full-time",
    experience: "4-7 yrs",
    salary: "$90,000 - $130,000",
    slug: "senior-full-stack-engineer-toolout",
    tags: ["React", "Next.js", "TypeScript", "PostgreSQL"],
    posted: "1 day ago",
  },
  {
    id: "sample-2",
    title: "Lead UI/UX Designer",
    company: "Apex Cloud Labs",
    location: "Bangalore, India / Remote",
    workMode: "Full-time",
    experience: "5+ yrs",
    salary: "Competitive",
    slug: "lead-ui-ux-designer-apex",
    tags: ["Figma", "Design Systems", "User Research"],
    posted: "2 days ago",
  },
  {
    id: "sample-3",
    title: "DevOps & Platform Specialist",
    company: "DataVerve Tech",
    location: "Singapore / Remote",
    workMode: "Contract",
    experience: "3-6 yrs",
    salary: "$80,000 - $110,000",
    slug: "devops-platform-specialist-dataverve",
    tags: ["Kubernetes", "AWS", "Terraform", "CI/CD"],
    posted: "3 days ago",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16 py-8 md:py-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <Container size="xl">
          <div className="mx-auto max-w-4xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/70 px-4 py-1.5 text-xs font-semibold text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Next-Generation Career Platform for Builders</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl text-slate-900 dark:text-white">
              Find your next role with{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                complete transparency
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-300">
              Discover verified tech and creative opportunities. Direct internal
              applications, genuine salaries, and strict privacy protection for your resume.
            </p>

            {/* Main Search Bar Shell */}
            <form
              action="/jobs"
              method="GET"
              className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col md:flex-row items-center gap-3">
                <div className="relative flex-1 w-full flex items-center">
                  <Search className="absolute left-3.5 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Job title, skills, or company..."
                    className="w-full h-12 pl-11 pr-4 rounded-xl text-sm bg-slate-50/60 dark:bg-slate-800/60 border-0 focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>

                <div className="relative flex-1 w-full flex items-center">
                  <MapPin className="absolute left-3.5 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    name="location"
                    placeholder="Location, city, or Remote"
                    className="w-full h-12 pl-11 pr-4 rounded-xl text-sm bg-slate-50/60 dark:bg-slate-800/60 border-0 focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full md:w-auto px-8 font-semibold h-12 rounded-xl"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Search Jobs
                </Button>
              </div>
            </form>

            {/* Quick Filter Badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium">Trending keywords:</span>
              {["Remote", "Next.js", "React", "Python", "Frontend", "Full-time"].map(
                (tag) => (
                  <Link
                    key={tag}
                    href={`/jobs?q=${encodeURIComponent(tag)}`}
                    className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    {tag}
                  </Link>
                )
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Popular Categories */}
      <section className="py-4">
        <Container size="xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Explore by Category
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Browse positions tailored to your specialized skill sets
              </p>
            </div>
            <Link
              href="/jobs"
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {POPULAR_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/jobs?category=${encodeURIComponent(cat.name)}`}
                className="group p-4 rounded-xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-blue-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div className="text-2xl mb-3">{cat.icon}</div>
                <div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {cat.count}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-4">
        <Container size="xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Featured Opportunities
                </h2>
                <Badge variant="accent">Curated Preview</Badge>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Verified listings with transparent application tracking
              </p>
            </div>
            <Link
              href="/jobs"
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              Browse all jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_FEATURED_JOBS.map((job) => (
              <Card
                key={job.id}
                hoverable
                className="flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-md">
                      {job.workMode}
                    </span>
                    <span className="text-xs text-slate-400">{job.posted}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 hover:text-blue-600 transition-colors">
                      <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
                    </h3>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                      <Building className="h-3.5 w-3.5 text-slate-400" />
                      {job.company}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" />
                      {job.experience}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {job.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-200">
                    {job.salary}
                  </span>
                  <Link href={`/jobs/${job.slug}`}>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Trust & Transparency Banner */}
      <section className="py-6">
        <Container size="xl">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 text-white p-8 md:p-12 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <span className="text-xs font-bold tracking-wider uppercase text-blue-400">
                  Ethical Recruitment Standard
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  Your resume is private. Never sold. Never exposed.
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Unlike traditional aggregator platforms, ToolOut Jobs operates with zero
                  cold scraping and zero fake job postings. You decide which verified
                  employer sees your profile snapshot.
                </p>
                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>One-click internal applications with verifiable status</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>Clear distinction between direct and external postings</span>
                  </div>
                </div>
              </div>

              {/* Employer CTA card */}
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-6 md:p-8 space-y-4">
                <h3 className="text-xl font-bold text-white">Hiring top talent?</h3>
                <p className="text-sm text-slate-300">
                  Post openings directly to verified candidates. Streamlined review tools,
                  clear audit histories, and candidate consent.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <Link href="/employer">
                    <Button variant="primary" className="bg-blue-500 hover:bg-blue-600 text-white w-full sm:w-auto">
                      Post a Job Listing
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 w-full sm:w-auto">
                      Employer Sign Up
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
