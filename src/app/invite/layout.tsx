import type { Metadata } from "next";

// Signed-in workspace: no public content, so keep it out of search results.
export const metadata: Metadata = {
  title: "Team invitation | ToolOut",
  description: "Accept an invitation to join a ToolOut team.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function InviteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
