import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { ProductGrid } from "@/components/products/ProductGrid";
import { Container } from "@/components/ui/Container";
import { buildMetadata } from "@/lib/seo";
import { getProducts, getOksidProducts, getSiteSettings } from "@/lib/db";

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
      getOksidProducts(),
    ]);
  } catch (err) {
    console.error("[ProductsPage] fetch error:", err);
  }

  const allProducts = [...dbProducts, ...oksidProducts].filter(
    (p) => 
      p.category !== "Sarf Malzeme ve Aksesuarlar" && 
      (p as any).categoryAlt !== "Sarf Malzeme ve Aksesuarlar"
  );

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
  const settings = await settingsPromise;

  return (
    <>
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
        </Container>
      </section>
    </>
  );
}
