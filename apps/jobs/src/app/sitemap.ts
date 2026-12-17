import { MetadataRoute } from "next";
import { COMING_SOON } from "@/lib/siteStatus";

export default function sitemap(): MetadataRoute.Sitemap {
  if (COMING_SOON) return [];
  const baseUrl = "https://jobs.toolout.online";
  const lastModified = "2026-10-26T00:00:00.000Z";

  return [
    {
      url: baseUrl,
      lastModified: lastModified,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/jobs`,
      lastModified: lastModified,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/companies`,
      lastModified: lastModified,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/login`,
      lastModified: lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/employer`,
      lastModified: lastModified,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];
}
