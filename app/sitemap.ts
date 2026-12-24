import type { MetadataRoute } from "next";
import { isIndexableEntry, resolveCanonicalUrl } from "@/lib/seo";
import { catalogPagePath, catalogPageSize, getIndexableCatalogProducts } from "@/lib/search-catalog";
import {
  getPublishedProjects,
  getServices,
  getBlogPosts,
  getServiceAreas,
  getCorporatePages,
} from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, services, posts, locations, corporate, projects] = await Promise.all([
    getIndexableCatalogProducts(),
    getServices(),
    getBlogPosts(),
    getServiceAreas(),
    getCorporatePages(),
    getPublishedProjects(),
  ]);

  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const path of ["/", "/urunler", "/referanslarimiz", "/blog", "/kendi-sistemini-tasarla"]) {
    entries.set(path, { url: resolveCanonicalUrl(path) });
  }
  for (let page = 1; page <= Math.ceil(products.length / catalogPageSize); page++) {
    const path = catalogPagePath(page);
    entries.set(path, { url: resolveCanonicalUrl(path) });
  }
  for (const { path } of products) {
    entries.set(path, { url: resolveCanonicalUrl(path) });
  }

  for (const project of projects) {
    const path = "/projeler/" + project.slug;
    if (isIndexableEntry(project, path)) entries.set(path, { url: resolveCanonicalUrl(path) });
  }

  // Use the same order as each public route when two records share a slug.
  const seen = new Set(entries.keys());
  const groups = [
    { records: posts, prefix: "/blog/" },
    { records: services, prefix: "/" },
    { records: locations, prefix: "/" },
    { records: corporate, prefix: "/" },
  ];

  for (const { records, prefix } of groups) {
    for (const record of records) {
      const slug = record.slug?.replace(/^\/+|\/+$/g, "");
      if (!slug || record.isActive === false) continue;

      const path = prefix + slug;
      if (seen.has(path)) continue;
      seen.add(path);
      if (!isIndexableEntry(record, path)) continue;

      const entry: MetadataRoute.Sitemap[number] = { url: resolveCanonicalUrl(path) };
      if (prefix === "/blog/" && record.updatedAt && Number.isFinite(Date.parse(record.updatedAt))) {
        entry.lastModified = record.updatedAt;
      }
      entries.set(path, entry);
    }
  }

  return Array.from(entries.values());
}
