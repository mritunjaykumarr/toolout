import { pageMetadata, SITE_ORIGIN } from "@/lib/seo";
import type { Metadata } from "next";
import HomeDirectory from "@/components/HomeDirectory";
import JsonLdScript from "@/components/JsonLdScript";
import { TOOLS } from "@/lib/tools";
import { BLOG_POSTS } from "@/lib/blog-posts";

export const metadata: Metadata = pageMetadata(
  "/",
  "ToolOut — Free Online PDF, Exam Photo, Resume & Dev Tools",
  "33 free browser tools for PDFs, govt exam photos, Aadhaar compression, UPI QR codes, resumes, and developer utilities. Fast, private, zero installation."
);

const HOME_GUIDES = BLOG_POSTS.map(({ slug, title, category }) => ({ slug, title, category }));

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_ORIGIN}/#webpage`,
      url: SITE_ORIGIN,
      name: "ToolOut — Free Online PDF, Exam Photo, Resume & Dev Tools",
      description:
        "Free online tools for PDFs, images, resumes, text, UPI QR codes, and developer utilities.",
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      about: { "@id": `${SITE_ORIGIN}/#organization` },
      mainEntity: { "@id": `${SITE_ORIGIN}/#tool-list` },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_ORIGIN}/#tool-list`,
      name: "ToolOut Free Online Tools Directory",
      numberOfItems: TOOLS.length,
      itemListElement: TOOLS.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.title,
        url: `${SITE_ORIGIN}${tool.path}`,
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_ORIGIN}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Are the tools free to use?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, every tool in this collection is 100% free to use with no hidden paywalls, subscriptions, or credit card requirements. You can process documents, generate QR codes, and convert files as often as you need.",
          },
        },
        {
          "@type": "Question",
          name: "Do my files stay on my device?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Most file, PDF, image, resume, and text tools process your content entirely inside your web browser using client-side WebAssembly and modern browser APIs. Your files never get uploaded to our server unless a specialized external service (such as domain WHOIS lookups) is explicitly required.",
          },
        },
        {
          "@type": "Question",
          name: "Can I save my favorite tools?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Simply click the bookmark icon on any tool card or in the tool workspace. Your saved tools are stored directly in your local browser so they remain readily available whenever you return.",
          },
        },
        {
          "@type": "Question",
          name: "Can I use ToolOut on my phone?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Absolutely. ToolOut is fully responsive and optimized for mobile devices, tablets, and desktop browsers alike. All utilities adapt comfortably to touch screens with large tap targets and clear layouts.",
          },
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <JsonLdScript data={homeJsonLd} />
      <HomeDirectory guides={HOME_GUIDES} />
    </>
  );
}
