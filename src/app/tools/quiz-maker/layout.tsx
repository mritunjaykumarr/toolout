import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free MCQ Quiz Maker — Build, Share & Auto-Grade Quizzes | ToolOut",
  description:
    "Create multiple-choice quizzes, share a link, and get automatic server-side scoring with per-question analytics. Timed tests, instant results, and a live responses dashboard. Free, no credit card.",
  keywords: [
    "quiz maker",
    "mcq quiz maker",
    "online quiz creator",
    "make a quiz online free",
    "multiple choice quiz maker",
    "timed quiz online",
    "auto graded quiz",
    "test maker online",
    "assessment tool",
    "toolout quiz maker",
  ],
  alternates: {
    canonical: "https://toolout.online/tools/quiz-maker",
  },
  openGraph: {
    title: "Free MCQ Quiz Maker — Build, Share & Auto-Grade Quizzes | ToolOut",
    description:
      "Build a multiple-choice quiz, share a link, and get automatic scoring with per-question analytics. Timed tests and instant results.",
    url: "https://toolout.online/tools/quiz-maker",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free MCQ Quiz Maker | ToolOut",
    description:
      "Create, share, and auto-grade multiple-choice quizzes with per-question analytics.",
    images: ["https://toolout.online/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://toolout.online/tools/quiz-maker#software",
      name: "ToolOut MCQ Quiz Maker",
      applicationCategory: "EducationalApplication",
      operatingSystem: "All modern browsers",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
      description:
        "Create multiple-choice quizzes, share a public link, and get automatic server-side scoring with per-question analytics and timed tests.",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://toolout.online" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Tools",
          item: "https://toolout.online/#tool-directory",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "MCQ Quiz Maker",
          item: "https://toolout.online/tools/quiz-maker",
        },
      ],
    },
  ],
};

export default function QuizMakerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
