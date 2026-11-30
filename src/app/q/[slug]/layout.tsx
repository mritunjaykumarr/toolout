import type { Metadata } from "next";

// Public quiz attempt pages are user-generated content: keep them out of the index and out of the
// sitemap, and never render an AdSlot here (ads run only on the first-party /tools/quiz-maker
// landing). See quiz.md §12. The attempt UI itself lives in the client page below.
export const metadata: Metadata = {
  title: "Take a quiz | ToolOut",
  description: "Answer this multiple-choice quiz on ToolOut.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function QuizAttemptLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
