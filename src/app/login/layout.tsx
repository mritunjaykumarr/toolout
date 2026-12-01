import type { Metadata } from "next";
import "../auth-dashboard.css";

export const metadata: Metadata = {
  title: "Sign in · ToolOut",
  description:
    "Sign in to ToolOut to keep your saved and recent tools in sync across every device.",
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.toolout.online/login" },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
