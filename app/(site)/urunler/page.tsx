import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/data/schemas";
import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { ProductGrid } from "@/components/products/ProductGrid";
import { Container } from "@/components/ui/Container";
import { buildMetadata } from "@/lib/seo";
import { getProducts, getOksidCardIndex, getSiteSettings } from "@/lib/db";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Tüm Ürünler ve Güvenlik Sistemleri | PrimeSec Teknoloji",
  description:
    "Alarm, kamera, akıllı ev, yangın, PDKS, kapı geçiş, araç takip ve network ürünlerini filtreleyerek inceleyin. Güvenlik ürünleri ve hard disk çözümleri.",
  path: "/urunler",
});

function categoryKey(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ");
}

function uniqueCategories(values: string[]) {
  const seen = new Set<string>();
  return values
    .map((value) => value.trim())
    .filter((value) => {
      if (!value || seen.has(categoryKey(value))) return false;
      seen.add(categoryKey(value));
      return true;
    })
    .sort((a, b) => a.localeCompare(b, "tr"));
}

export default async function ProductsPage() {
  const settingsPromise = getSiteSettings();
  // Her iki kaynaktan da ürünleri çek ve birleştir
  let dbProducts: any[] = [];
  let oksidProducts: any[] = [];
  try {
    [dbProducts, oksidProducts] = await Promise.all([
      getProducts(),
      getOksidCardIndex(),
    ]);
  } catch (err) {
    console.error("[ProductsPage] fetch error:", err);
  }

  const allProducts = [...new Map([...dbProducts,...oksidProducts].map(p=>[p.slug,p])).values()];

  // Only send fields used by the client-side grid. Product detail fields and
  // image galleries can add megabytes to the RSC payload for large catalogs.
  const gridProducts = allProducts.map((product: any) => ({
    slug: product.slug,
    name: product.name || product.title || "",
    code: product.code || "",
    category: product.category || "",
    categoryAlt: product.categoryAlt || "",
    brand: product.brand || "",
    usage: Array.isArray(product.usage) ? product.usage : [],
    description: product.description || "",
    image: product.image || "/images/alarm-sistemi.svg",
    tags: Array.isArray(product.tags) ? product.tags.slice(0, 8) : [],
    features: Array.isArray(product.features)
      ? product.features.slice(0, 8).map((feature: any) =>
          typeof feature === "string"
            ? feature
            : `${feature.title || ""} ${feature.description || ""}`.trim(),
        )
      : [],
  }));

  const brands = Array.from(new Set(gridProducts.map((p) => p.brand)));
  // Oksid'den gelen tüm alt kategorileri göster; sadece aynı kategorinin yazım
  // farkıyla oluşan tekrarlarını kaldır.
  const categories = uniqueCategories(
    gridProducts.map((product) => product.categoryAlt || product.category)
  );
  const representatives = new Map<string,{name:string;slug:string}>();
  for (const item of gridProducts) {
    const category = item.categoryAlt || item.category;
    if (category && !representatives.has(category)) representatives.set(category,item);
  }
  const settings = await settingsPromise;

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Ana Sayfa", url: "/" }, { name: "Ürünler", url: "/urunler" }])} />
      <PageHero
        title="Tüm Ürünler"
        description="PrimeSec Teknoloji ürün kataloğunda alarm, kamera, akıllı ev, yangın, PDKS, kapı geçiş, araç takip, güvenlik ve depolama çözümlerini filtreleyerek inceleyin."
        crumbs={[{ label: "Ürünler", href: "/urunler" }]}
      />
      <section className="bg-surface py-12">
        <Container>
          <Link href="/urunler/katalog" className="mb-6 inline-flex rounded-xl border border-border bg-white px-4 py-3 font-semibold text-primary-700 hover:bg-slate-50">
            Tüm ürünlerin alfabetik listesini aç
          </Link>
          <ProductGrid
            initialProducts={gridProducts as any}
            initialCategories={categories}
            initialBrands={brands}
            initialSubCategories={categories}
            whatsappPhone={settings.whatsapp}
          />
          {representatives.size > 0 && <details className="mt-8 rounded-xl border bg-white p-5">
            <summary className="cursor-pointer font-bold">Her kategoriden bir model inceleyin</summary>
            <ul className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              {[...representatives].map(([category,item])=><li key={category}>
                <strong className="block">{category}</strong>
                <Link prefetch={false} href={"/urunler/"+item.slug} className="text-cyan-800 underline">{item.name}</Link>
              </li>)}
            </ul>
          </details>}
        </Container>
      </section>
    </>
  );
}
