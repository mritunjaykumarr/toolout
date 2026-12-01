import type { Metadata } from "next";
import "../../auth-dashboard.css";

export const metadata: Metadata = {
  title: "Reset your password | ToolOut",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function ResetLayout({ children }: { children: React.ReactNode }) { return children; }
