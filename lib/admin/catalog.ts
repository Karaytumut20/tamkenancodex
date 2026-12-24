import { revalidatePath, revalidateTag } from "next/cache";

export function refreshCatalog() {
  revalidateTag("catalog-brands");
  for (const path of ["/admin/products", "/admin/seo", "/sitemap.xml", "/llms.txt", "/"]) revalidatePath(path);
  revalidatePath("/urunler", "layout");
  revalidatePath("/urunler/[slug]", "page");
  revalidatePath("/urunler/katalog/[[...sayfa]]", "page");
  revalidatePath("/[...slug]", "page");
  revalidatePath("/blog/[slug]", "page");
}
