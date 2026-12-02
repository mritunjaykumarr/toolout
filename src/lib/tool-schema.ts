import { SITE_ORIGIN, canonicalUrl } from "./seo";

export interface ToolSchemaFaq {
  question: string;
  answer: string;
}

export interface ToolSchemaInput {
  path: string;
  name: string;
  description: string;
  breadcrumbName: string;
  applicationCategory?: string;
  priceCurrency?: string;
  featureList?: string[];
  faqs?: ToolSchemaFaq[];
}

export function buildToolJsonLd({
  path,
  name,
  description,
  breadcrumbName,
  applicationCategory = "UtilitiesApplication",
  priceCurrency = "USD",
  featureList,
  faqs,
}: ToolSchemaInput) {
  const url = canonicalUrl(path);

  const graph: Record<string, unknown>[] = [
    {
      "@type": "SoftwareApplication",
      "@id": `${url}#software`,
      url,
      name,
      applicationCategory,
      operatingSystem: "All modern browsers",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency,
        availability: "https://schema.org/InStock",
      },
      description,
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      ...(featureList?.length ? { featureList } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
        { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_ORIGIN}/tools` },
        { "@type": "ListItem", position: 3, name: breadcrumbName, item: url },
      ],
    },
  ];

  if (faqs && faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
