import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://toolout.online";

  const routes = [
    {
      url: `${baseUrl}`,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/sitemap`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/resume-builder`,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools/exam-photo-resizer`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/passport-photo-maker`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/biodata-maker`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/age-calculator`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/doc-to-pdf`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/ats-checker`,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools/pdf-editor`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/image-resizer`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/hd-background-remover`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/quiz-maker`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/tools/qr-code-generator`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/upi-qr-generator`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/word-counter`,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/case-converter`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/diff-checker`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/password-generator`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/invoice-generator`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/json-formatter`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/pdf-suite`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/file-converter`,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/bulk-mailer`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/link-shortener`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/recruiter-matcher`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/tools/domain-checker`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/og-preview`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/json-to-ts`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/playground`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/dev-utils`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
  ];

  return routes.map((route) => ({
    ...route,
    images: [`${baseUrl}/og-image.png`],
  }));
}

