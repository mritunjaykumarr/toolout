import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  ...pageMetadata("/contact", "Contact ToolOut — Support & Feedback", "Contact ToolOut for tool support, feature requests, bug reports, and privacy questions."),
};

export default function ContactPage() {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact ToolOut",
    url: "https://www.toolout.online/contact",
    description:
      "Contact page for ToolOut online utilities: technical support, bug reports, tool suggestions, and privacy questions.",
    mainEntity: {
      "@type": "Organization",
      name: "ToolOut",
      url: "https://www.toolout.online",
      logo: "https://www.toolout.online/icon.svg",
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
