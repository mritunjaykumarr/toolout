import type { Metadata } from "next";

// Signed-in workspace: no public content, so keep it out of search results.
export const metadata: Metadata = {
  title: "Invoices workspace | ToolOut",
  description: "Sign in to manage your team invoices in ToolOut.",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function InvoicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
