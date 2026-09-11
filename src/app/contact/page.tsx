import type { Metadata } from "next";
import Link from "next/link";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact ToolOut — Support, Feedback & Advertising Inquiries",
  description:
    "Get in touch with the ToolOut team for support, feature requests, bug reports, and advertising or AdSense partnership inquiries.",
  alternates: {
    canonical: "https://toolout.online/contact",
  },
  openGraph: {
    title: "Contact ToolOut Support & Partnerships",
    description:
      "Reach out to ToolOut for customer support, advertising inquiries, tool suggestions, or technical feedback. We typically respond within 24–48 hours.",
    url: "https://toolout.online/contact",
    siteName: "ToolOut",
    type: "website",
  },
};

export default function ContactPage() {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact ToolOut",
    url: "https://toolout.online/contact",
    description:
      "Official contact page for ToolOut online utilities. Inquire about technical support, bug reports, tool suggestions, and advertising partnerships.",
    mainEntity: {
      "@type": "Organization",
      name: "ToolOut",
      url: "https://toolout.online",
      logo: "https://toolout.online/icon.svg",
      contactPoint: [
        {
          "@type": "ContactPoint",
          email: "support@toolout.online",
          contactType: "customer support",
          availableLanguage: ["English"],
        },
        {
          "@type": "ContactPoint",
          email: "partners@toolout.online",
          contactType: "advertising inquiries",
          availableLanguage: ["English"],
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />
      <ContactClient />
    </>
  );
}
