import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Manage your quiz | ToolOut",
  description: "Private quiz editing and results workspace.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function PrivateQuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
