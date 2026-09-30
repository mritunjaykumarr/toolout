// Shared FAQ source for the Quiz Maker. Imported by both layout.tsx (FAQPage JSON-LD, server) and
// page.tsx (the visible accordion, client) so the structured data and the on-page content can never
// drift apart. Answers are kept honest and accurate to what the tool actually does — Google's
// FAQ-rich-result guidelines require the visible answer to match the markup.

export interface QuizFaq {
  q: string;
  a: string;
}

export const QUIZ_FAQS: QuizFaq[] = [
  {
    q: "Is the MCQ Quiz Maker free?",
    a: "Yes. Creating, sharing, and auto-grading multiple-choice quizzes is completely free with no credit card and no trial limit. The tool is supported by ads on this page only.",
  },
  {
    q: "Do I need an account to make a quiz?",
    a: "You need a free ToolOut account to build quizzes and view responses, so your quizzes are saved to you. Participants also sign in when they attempt a quiz, which lets each person submit exactly once.",
  },
  {
    q: "Is this a good free alternative to Google Forms or Kahoot?",
    a: "It is a focused free alternative for single-answer multiple-choice quizzes. You write questions, mark the correct option, publish one shareable link, and get automatic scoring plus a per-question correct-rate breakdown — without a spreadsheet or a paid plan.",
  },
  {
    q: "Can I set a time limit for the quiz?",
    a: "Yes. Add a time limit in minutes and the countdown is enforced on the server, so refreshing the page or tampering with the clock gains no extra time. Leave it blank for an untimed quiz.",
  },
  {
    q: "How is the quiz graded?",
    a: "Grading is automatic and happens on the server the moment a participant submits. Correct answers are never sent to a participant's browser before grading, so the answer key stays private.",
  },
  {
    q: "When can participants see their results?",
    a: "You choose per quiz: immediately after submitting, only after you close the quiz, or never (only you see the scores). You can change how much marks each question is worth as well.",
  },
  {
    q: "Who is the quiz maker for?",
    a: "Teachers and trainers running classroom or online tests, students making practice quizzes, recruiters screening candidates, and teams building knowledge checks or onboarding assessments.",
  },
];
