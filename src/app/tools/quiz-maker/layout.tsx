import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { QUIZ_FAQS } from "./faq";

export const metadata: Metadata = {
  ...pageMetadata("/tools/quiz-maker", "Free Online Quiz Maker — Auto-Graded MCQ Quizzes | ToolOut", "Create multiple-choice quizzes, share a link, and get automatic server-side scoring with analytics. Timed tests and live responses free on ToolOut."),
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
  ]
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/quiz-maker#software",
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
      "@id": "https://www.toolout.online/tools/quiz-maker#faq",
      mainEntity: QUIZ_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.toolout.online" },
        {
          "@type": "ListItem",
          position: 2,
          name: "Tools",
          item: "https://www.toolout.online/tools",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "MCQ Quiz Maker",
          item: "https://www.toolout.online/tools/quiz-maker",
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
