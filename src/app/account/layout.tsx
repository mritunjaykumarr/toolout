import type { Metadata } from "next";
import "../auth-dashboard.css";

export const metadata: Metadata = {
  title: "Your account · ToolOut",
  description: "Manage your ToolOut account and your saved tools.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.toolout.online/account" },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
