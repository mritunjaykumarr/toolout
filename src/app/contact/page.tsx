import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact ToolOut — Support & Feedback",
  description:
    "Contact ToolOut for tool support, feature requests, bug reports, and privacy questions.",
  alternates: {
    canonical: "https://toolout.online/contact",
  },
  openGraph: {
    title: "Contact ToolOut Support",
    description:
      "Send ToolOut a support request through the contact form or email support@toolout.online.",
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
      "Contact page for ToolOut online utilities: technical support, bug reports, tool suggestions, and privacy questions.",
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
