import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Bulk Mail Sender Online — Official Gmail OAuth2 API | ToolOut",
  description: "Send personalized bulk cold emails and automated outreach campaigns safely through Google's official Gmail API with dynamic CSV variables. Free to use; Gmail sending limits and account permissions apply.",
  keywords: [
    "bulk email sender",
    "bulk mailer online free",
    "gmail api cold email",
    "send mass emails gmail",
    "csv email campaign",
    "free email automation",
    "personalized mail merge",
    "toolout bulk mailer"
  ],
  alternates: {
    canonical: "https://toolout.online/tools/bulk-mailer",
  },
  openGraph: {
    title: "Free Bulk Mail Sender Online — Official Gmail OAuth2 API | ToolOut",
    description: "Send personalized multi-contact email campaigns directly via your Gmail account using CSV variables. Gmail sending limits apply.",
    url: "https://toolout.online/tools/bulk-mailer",
    siteName: "ToolOut",
    type: "website",
    images: [{ url: "https://toolout.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Bulk Mail Sender Online | ToolOut",
    description: "Automate cold email outreach with dynamic CSV tags using official Google Gmail OAuth API.",
    images: ["https://toolout.online/og-image.png"],
  }
};

export default function BulkMailerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
