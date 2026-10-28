import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/candidate/", "/employer/"],
    },
    sitemap: "https://jobs.toolout.online/sitemap.xml",
  };
}
