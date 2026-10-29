export interface PricingPlan {
  id: "free" | "standard" | "featured_unlimited";
  name: string;
  price: number;
  currency: string;
  period: string;
  tagline: string;
  isPopular?: boolean;
  features: string[];
  ctaLabel: string;
  href: string;
}

export const EMPLOYER_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Starter Employer",
    price: 0,
    currency: "USD",
    period: "forever",
    tagline: "Essential tools for startups and hiring teams with occasional vacancies.",
    features: [
      "Up to 2 active vacancy listings",
      "Direct candidate 1-click applications",
      "Candidate resume viewer & download",
      "Standard employer verification",
      "Community support",
    ],
    ctaLabel: "Start Free",
    href: "/register?role=employer",
  },
  {
    id: "standard",
    name: "Growth Hiring",
    price: 49,
    currency: "USD",
    period: "per vacancy / 30 days",
    tagline: "High-visibility placement to fill tech, business, and design roles fast.",
    isPopular: true,
    features: [
      "Pinned to top of search results for 30 days",
      "Distinctive 'Featured' badge & border glow",
      "Instant email notifications on new applications",
      "Direct ATS candidate download & export",
      "Priority administrative account verification",
      "Highlighted across category feeds",
    ],
    ctaLabel: "Promote a Vacancy",
    href: "/employer",
  },
  {
    id: "featured_unlimited",
    name: "Enterprise Talent Desk",
    price: 199,
    currency: "USD",
    period: "monthly",
    tagline: "Complete recruitment workspace for growing companies and agencies.",
    features: [
      "Unlimited active job listings",
      "5 concurrent 'Featured' listings included",
      "AI resume match evaluation for applicants",
      "Custom company discovery page",
      "Dedicated account manager & fast-track review",
      "Custom candidate screening questions",
    ],
    ctaLabel: "Contact Enterprise",
    href: "mailto:support@toolout.online?subject=ToolOut%20Jobs%20Enterprise%20Inquiry",
  },
];

