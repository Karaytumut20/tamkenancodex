import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  const publicCrawl = {
    allow: "/",
    disallow: ["/admin$", "/admin/", "/api$", "/api/", "/offline.html"],
  };

  return {
    rules: [
      { userAgent: "*", ...publicCrawl },
      { userAgent: ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User"], ...publicCrawl },
    ],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
