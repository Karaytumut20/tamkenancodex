import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/data/schemas";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { buildMetadata } from "@/lib/seo";
import { catalogPagePath, catalogPageSize, getIndexableCatalogProducts } from "@/lib/search-catalog";

export const revalidate = 3600;

type PageProps = { params: Promise<{ sayfa?: string[] }> };

function pageNumber(parts: string[] = []) {
  if (parts.length === 0) return 1;
  if (parts.length !== 1 || !/^[1-9]\d{0,4}$/.test(parts[0])) return null;
  return Number(parts[0]);
}

export async function generateMetadata({ params }: PageProps) {
  const page = pageNumber((await params).sayfa);
  if (!page) return {};
  const products = await getIndexableCatalogProducts();
  const start = (page - 1) * catalogPageSize;
  if (start >= products.length && page > 1) return {};
  const end = Math.min(start + catalogPageSize, products.length);
  return buildMetadata({
    title: page === 1 ? "Güvenlik Ürünleri Kataloğu | PrimeSec Teknoloji" : `Güvenlik Ürünleri Kataloğu, Sayfa ${page} | PrimeSec`,
    description: end ? `PrimeSec güvenlik kataloğunda ${products.length} ürünün ${start + 1}–${end} arasındaki modellerini inceleyin. ${products[start].name.slice(0,32)} ile başlayan listedeki teknik bilgileri karşılaştırın.` : "PrimeSec güvenlik ürünleri kataloğu.",
    path: catalogPagePath(page),
  });
}

export default async function CatalogPage({ params }: PageProps) {
  const { sayfa } = await params;
  const page = pageNumber(sayfa);
  if (!page) notFound();
  if (sayfa && page === 1) permanentRedirect(catalogPagePath(1));

  const products = await getIndexableCatalogProducts();
  const totalPages = Math.max(1, Math.ceil(products.length / catalogPageSize));
  if (page > totalPages) notFound();

  const offset = (page - 1) * catalogPageSize;
  const visibleProducts = products.slice(offset, offset + catalogPageSize);

  return (
    <>
      <JsonLd data={breadcrumbSchema([
        { name: "Ana Sayfa", url: "/" },
        { name: "Ürünler", url: "/urunler" },
        { name: "Katalog", url: catalogPagePath(1) },
        ...(page > 1 ? [{ name: "Sayfa " + page, url: catalogPagePath(page) }] : []),
      ])} />
      <PageHero
        title={page === 1 ? "Güvenlik Ürünleri Kataloğu" : `Güvenlik Ürünleri Kataloğu – Sayfa ${page}`}
        description="Güvenlik ürünlerini model adına göre inceleyin. Teknik özellikler ve teklif için ilgili ürün sayfasını açın."
        crumbs={[{ label: "Ürünler", href: "/urunler" }, { label: "Katalog", href: catalogPagePath(1) }]}
      />
      <section className="bg-white py-10 md:py-14">
        <Container>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-muted">
              {products.length > 0 ? `${products.length} üründen ${offset + 1}–${offset + visibleProducts.length} arası` : "Listelenecek ürün bulunamadı."}
            </p>
            <Link href="/urunler" className="font-semibold text-primary-700 underline underline-offset-4">Ürünleri filtrele</Link>
          </div>
          <ul className="grid gap-x-8 divide-y divide-border sm:grid-cols-2 sm:divide-y-0">
            {visibleProducts.map(({ path, name, category }) => (
              <li key={path} className="border-border py-3 sm:border-b">
                <Link href={path} prefetch={false} className="font-semibold text-ink hover:text-primary-700 hover:underline">{name}</Link>
                {category && <p className="mt-1 text-sm text-ink-muted">{category}</p>}
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav aria-label="Katalog sayfaları" className="mt-8 flex flex-wrap gap-2">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) =>
                number === page ? (
                  <span key={number} aria-current="page" className="grid min-h-11 min-w-11 place-items-center rounded-md bg-primary-700 text-sm font-bold text-white">{number}</span>
                ) : (
                  <Link key={number} href={catalogPagePath(number)} prefetch={false} aria-label={`Katalog sayfası ${number}`} className="grid min-h-11 min-w-11 place-items-center rounded-md border border-border text-sm font-semibold text-primary-700 hover:bg-slate-50">{number}</Link>
                ),
              )}
            </nav>
          )}
        </Container>
      </section>
    </>
  );
}
