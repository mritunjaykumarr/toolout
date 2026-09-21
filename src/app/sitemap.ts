import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://toolout.online";
  const now = new Date();

  const routes = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/sitemap`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${baseUrl}/tools/resume-builder`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools/exam-photo-resizer`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/passport-photo-maker`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/biodata-maker`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/age-calculator`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/doc-to-pdf`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/ats-checker`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools/pdf-editor`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/image-resizer`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/qr-code-generator`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/upi-qr-generator`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/word-counter`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.99,
    },
    {
      url: `${baseUrl}/tools/case-converter`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/diff-checker`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/password-generator`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/invoice-generator`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/json-formatter`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/pdf-suite`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/file-converter`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tools/bulk-mailer`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/tools/recruiter-matcher`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/tools/domain-checker`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/og-preview`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/json-to-ts`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/playground`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/dev-utils`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tools/irctc`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
  ];

  return routes.map((route) => ({
    ...route,
    images: [`${baseUrl}/og-image.png`],
  }));
}

