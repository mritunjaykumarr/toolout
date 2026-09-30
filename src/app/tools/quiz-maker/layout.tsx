import type { Metadata } from "next";
import { QUIZ_FAQS } from "./faq";

export const metadata: Metadata = {
  title: "Free Online Quiz Maker — Create, Share & Auto-Grade MCQ Quizzes | ToolOut",
  description:
    "Free online MCQ quiz maker for teachers, trainers and students. Create multiple-choice quizzes, share one link, and get automatic server-side scoring with per-question analytics. Timed tests, instant results, live responses dashboard — no credit card.",
  keywords: [
    "quiz maker",
    "free quiz maker",
    "online quiz maker",
    "online quiz maker free",
    "mcq quiz maker",
    "quiz generator",
    "create quiz online",
    "make a quiz online free",
    "multiple choice quiz maker",
    "online test maker",
    "test maker online",
    "mcq test maker",
    "exam maker online",
    "aptitude test maker",
    "timed quiz online",
    "auto graded quiz",
    "self grading quiz",
    "quiz maker for teachers",
    "quiz maker for students",
    "quiz maker for classroom",
    "google forms quiz alternative",
    "kahoot alternative",
    "quizizz alternative",
    "typeform quiz alternative",
    "shareable quiz link",
    "assessment tool",
    "toolout quiz maker",
  ],
  alternates: {
    canonical: "https://toolout.online/tools/quiz-maker",
  },
  openGraph: {
    title: "Free Online Quiz Maker — Create, Share & Auto-Grade MCQ Quizzes | ToolOut",
    description:
      "Free MCQ quiz maker for teachers, trainers and students. Build a quiz, share one link, and get automatic scoring with per-question analytics. Timed tests, instant results.",
    url: "https://toolout.online/tools/quiz-maker",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Quiz Maker | ToolOut",
    description:
      "Create, share, and auto-grade multiple-choice quizzes with per-question analytics. A free Google Forms / Kahoot alternative.",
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
      featureList: [
        "Create single-answer multiple-choice quizzes",
        "Set marks per question",
        "Server-enforced time limits",
        "Automatic server-side scoring",
        "Per-question correct-rate analytics",
        "Shareable public quiz link",
        "Choose when participants see results",
      ],
      description:
        "Free online MCQ quiz maker: create multiple-choice quizzes, share a public link, and get automatic server-side scoring with per-question analytics and timed tests. A free alternative to Google Forms quizzes and Kahoot for teachers, trainers and students.",
    },
    {
      "@type": "FAQPage",
      "@id": "https://toolout.online/tools/quiz-maker#faq",
      mainEntity: QUIZ_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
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
