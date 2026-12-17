import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = {
  ...pageMetadata(
    "/dashboard",
    "Dashboard | ToolOut",
    "Your ToolOut dashboard - saved tools, recently used, and collections",
  ),
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function DashboardPage() {
  return <DashboardClient />;
}
