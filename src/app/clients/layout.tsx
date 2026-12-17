import type { Metadata } from "next";

// Signed-in workspace: no public content, so keep it out of search results.
export const metadata: Metadata = {
  title: "Client history | ToolOut",
  description: "Sign in to view client invoice history in ToolOut.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function ClientsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
