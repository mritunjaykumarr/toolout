import type { Metadata } from "next";

// Signed-in workspace: no public content, so keep it out of search results.
export const metadata: Metadata = {
  title: "Team members | ToolOut",
  description: "Sign in to manage your ToolOut team.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  return children;
}
