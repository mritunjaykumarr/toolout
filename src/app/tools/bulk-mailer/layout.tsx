import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  ...pageMetadata("/tools/bulk-mailer", "Free Bulk Mail Sender Online — Official Gmail OAuth2 API | ToolOut", "Send personalized bulk cold emails and automated outreach campaigns safely through Google's official Gmail API with dynamic CSV variables. Free to use; Gmail sending limits and account permissions apply."),
  keywords: [
    "bulk email sender",
    "bulk mailer online free",
    "gmail api cold email",
    "send mass emails gmail",
    "csv email campaign",
    "free email automation",
    "personalized mail merge",
    "toolout bulk mailer"
  ]
};

export default function BulkMailerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
