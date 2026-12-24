import { cache } from "react";
import { getOksidCardIndex, getProducts } from "@/lib/db";
import { isIndexableEntry } from "@/lib/seo";

export const catalogPageSize = 60;

export function catalogPagePath(page: number) {
  return page === 1 ? "/urunler/katalog" : `/urunler/katalog/${page}`;
}

export const getIndexableCatalogProducts = cache(async () => {
  const [oksid, manual] = await Promise.all([getOksidCardIndex(), getProducts()]);
  const seen = new Set<string>();
  const products: { path: string; name: string; category: string }[] = [];

  // The detail route uses the imported record first when slugs overlap.
  for (const item of [...oksid, ...manual]) {
    const slug = item.slug?.replace(/^\/+|\/+$/g, "");
    if (!slug || item.isActive === false || seen.has(slug)) continue;
    seen.add(slug);

    const path = `/urunler/${slug}`;
    if (!isIndexableEntry(item, path)) continue;
    products.push({ path, name: item.name || item.title || slug, category: item.categoryAlt || item.category || "" });
  }

  return products.sort((a, b) => a.name.localeCompare(b.name, "tr") || a.path.localeCompare(b.path));
});
