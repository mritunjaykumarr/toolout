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

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.toolout.online/tools/bulk-mailer#software",
      "name": "ToolOut Bulk Mail Sender & Campaign Suite",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All modern browsers",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
      },
      "description": "Deliver personalized multi-recipient email campaigns using CSV merge tags and Google's official Gmail API."
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.toolout.online" },
        { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://www.toolout.online/#tool-directory" },
        { "@type": "ListItem", "position": 3, "name": "Bulk Mailer", "item": "https://www.toolout.online/tools/bulk-mailer" }
      ]
    }
  ]
};

export default function BulkMailerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
