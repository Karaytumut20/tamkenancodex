import { productCopy, productSearchDescription } from "@/lib/content-assistant";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, ClipboardCheck, ShieldCheck, Sparkles, HardDrive, Tag, CheckSquare } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductCard } from "@/components/products/ProductCard";
import { Container } from "@/components/ui/Container";
import { type Product } from "@/data/products";
import { siteConfig } from "@/data/site";
import { whatsappUrl as buildWhatsAppUrl } from "@/lib/whatsapp";
import { buildMetadata, isIndexableEntry, resolveCanonicalUrl } from "@/lib/seo";
import { getProductBySlug, getRelatedOksidCards, getProducts, getOksidProductBySlug, getOksidCardIndex, getSiteSettings, type OksidProduct } from "@/lib/db";
import { ProductImageGallery } from "@/components/products/ProductImageGallery";
import { breadcrumbSchema, websiteId } from "@/data/schemas";

export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const [dbProducts, oksidProducts] = await Promise.all([
      getProducts(),
      getOksidCardIndex(),
    ]);
    return Array.from(new Set([...dbProducts, ...oksidProducts].map(({ slug }) => slug)), (slug) => ({ slug }));
  } catch (err) {
    console.error("[generateStaticParams/urunler] error:", err);
    return [];
  }
}

type CatalogProduct = (Product | OksidProduct) & Partial<Pick<OksidProduct,
  "categoryAlt" | "garantiAy" | "sideAttributes" | "technicalAttributes"
>> & { canonicalUrl?: string; imageAlt?:string };

function productGuide(category: string) {
  const key = (category || "").replace(/İ/g, "i").toLowerCase();
  if (key.includes("kayıt cihaz")) return {
    question: "Mevcut kameralar bu kayıt cihazıyla çalışır mı?",
    answer: "Kameraların bağlantı türünü, çözünürlüğünü ve toplam sayısını listeleyin. Teklifte bu değerleri kayıt cihazının desteklediği girişler ve eşzamanlı kayıt kapasitesiyle karşılaştırın.",
    href: "/kamera-sistemleri/cctv-kamera", label: "CCTV kayıt sistemlerini inceleyin",
  };
  if (key.includes("araç")) return undefined;
  if (key.includes("kamera")) return {
    question: "Kamera seçerken hangi bilgiler gerekli?",
    answer: "Görüntülemek istediğiniz noktaya uzaklığı, alanın genişliğini ve gece aydınlatmasını belirtin. Var olan bir sisteme ekleme yapacaksanız kayıt cihazının modelini de paylaşın.",
    href: "/kamera-sistemleri", label: "Kamera kurulumu nasıl planlanır?",
  };
  if (key.includes("7/24 disk")) return {
    question: "Kamera kaydı için kaç TB gerekir?",
    answer: "Örneğin dört kamera sürekli olarak kamera başına ortalama 2 Mbit/sn veri üretirse 30 günlük ham video yaklaşık 2,59 TB tutar. Ses, ek kayıt verileri ve kullanılabilir disk kapasitesi sonucu değiştirir. Kayıt cihazının desteklediği disk boyutunu da doğrulayın.",
    href: "/blog/guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir", label: "Kendi kayıt sürenizi hesaplayın",
  };
  if (key.includes("ssd") || key.includes("nas disk")) return {
    question: "Bu disk mevcut cihaza uyar mı?",
    answer: "Cihazın tam modelini, boş disk yuvasının ölçüsünü ve desteklenen bağlantı türünü kontrol edin. Teklif talebine bu bilgileri ve ihtiyaç duyduğunuz kullanılabilir kapasiteyi ekleyin.",
    href: "/iletisim", label: "Disk uyumluluğunu sorun",
  };
  if (key.includes("alarm") && !key.includes("yangın")) return {
    question: "Mevcut alarm sistemine eklenebilir mi?",
    answer: "Panelin marka ve modelini, kullanılan sensörleri ve eklenecek noktaları belirtin. Kablosuz ürünlerde panelin desteklediği cihaz serisini ve kalan bağlantı kapasitesini kontrol ettirin.",
    href: "/alarm-sistemleri", label: "Alarm sistemi seçeneklerini inceleyin",
  };
}

function productSpecs(product: CatalogProduct) {
  if (product.showSpecs === false) return [];
  if (product.technicalAttributes?.length) return product.technicalAttributes;
  if (product.categoryAlt !== undefined) return [];
  return product.specs ?? [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  try {
    const { slug } = await params;
    const product = (await getOksidProductBySlug(slug)) ?? (await getProductBySlug(slug));
    if (product) {
      return buildMetadata({
        title: product.metaTitle || productCopy(product).title,
        description: productSearchDescription(product),
        path: `/urunler/${product.slug}`,
        image: product.image,
        robotsIndex: product.robotsIndex,
        robotsFollow: product.robotsFollow,
        canonicalUrl: product.canonicalUrl,
        ogTitle: product.ogTitle,
        ogDescription: product.ogDescription,
        twitterTitle: product.twitterTitle,
        twitterDescription: product.twitterDescription,
        twitterImage: product.twitterImage,
      });
    }

  } catch (err) {
    console.error("[generateMetadata/urunler] error:", err);
  }
  return {};
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  
  let settings;
  try {
    settings = await getSiteSettings();
  } catch {
    const { siteConfig } = await import("@/data/site");
    settings = siteConfig;
  }
  const representatives = (settings as any).representatives || [];
  const omer = representatives.find((representative: any) =>
    representative.name.toLocaleLowerCase("tr-TR").includes("ömer"),
  );
  const productWhatsApp = omer?.whatsapp || representatives[1]?.whatsapp || "905519542605";

  let oksidProduct: any = null;
  let product: any = null;
  try {
    oksidProduct = await getOksidProductBySlug(slug);
    product = oksidProduct ?? await getProductBySlug(slug);
  } catch (err) {
    console.error("[ProductDetailPage] fetch error:", err);
  }
  if (!product) notFound();

  // Redirect Guard
  if (product.redirectTo) {
    redirect(product.redirectTo);
  }

  return (
    <OksidProductPage
      product={product}
      productWhatsApp={productWhatsApp}
      catalogWhatsApp={settings.whatsapp}
    />
  );
}

async function OksidProductPage({ product, productWhatsApp, catalogWhatsApp }: {
  product: CatalogProduct;
  productWhatsApp: string;
  catalogWhatsApp: string;
}) {
  const canonical = resolveCanonicalUrl(`/urunler/${product.slug}`, product.canonicalUrl);
  let manuelUrunler: (Product & { isActive?: boolean })[] = [];
  let tumOksidUrunler: OksidProduct[] = [];
  try {
    [manuelUrunler, tumOksidUrunler] = await Promise.all([getProducts(), getRelatedOksidCards(product.slug, product.category, product.categoryAlt)]);
  } catch (err) {
    console.error("[OksidProductPage] related products fetch error:", err);
  }
  const categoryKey = (value?: string) => value?.trim().toLocaleLowerCase("tr-TR");
  const category = categoryKey(product.category);
  const subcategory = categoryKey(product.categoryAlt);
  const brand = categoryKey(product.brand);
  const relatedBySlug = new Map<string, CatalogProduct>();
  for (const item of [...tumOksidUrunler, ...manuelUrunler]) {
    if (!item.slug || item.slug === product.slug || item.isActive === false || !isIndexableEntry(item, "/urunler/" + item.slug)) continue;
    if (!relatedBySlug.has(item.slug)) relatedBySlug.set(item.slug, item);
  }
  const relevance = (item: { category?: string; categoryAlt?: string; brand?: string }) =>
    (subcategory && categoryKey(item.categoryAlt) === subcategory ? 4 : 0) +
    (category && categoryKey(item.category) === category ? 2 : 0) +
    (!subcategory && brand && categoryKey(item.brand) === brand ? 1 : 0);
  const order = (value:string)=>value > product.slug ? 0 : 1;
  // Keep a circular category link even when one brand dominates the first four.
  const candidates = [...relatedBySlug.values()];
  const nextModel = candidates.filter(item => subcategory
    ? categoryKey(item.categoryAlt) === subcategory
    : categoryKey(item.category) === category && !item.categoryAlt)
    .sort((a,b)=>order(a.slug)-order(b.slug) || (a.slug<b.slug?-1:1))[0];
  const ilgiliUrunler = candidates
    .filter(item => relevance(item) > 0)
    .sort((a, b) => relevance(b) - relevance(a) ||
      order(a.slug) - order(b.slug) || (a.slug < b.slug ? -1 : 1))
    .slice(0, 4);

  if (nextModel && !ilgiliUrunler.includes(nextModel)) ilgiliUrunler.splice(3, 1, nextModel);
  const comparison = [product, ...ilgiliUrunler];
  const specs = comparison.map(item=>new Map(
    (item.showSpecs === false ? [] : item.technicalAttributes || [])
      .filter(field=>field?.active !== false && field.title && field.description)
      .map(field=>[field.title.trim(),field.description] as const)
  ));
  const commonSpecs = [...specs[0].keys()].filter(key=>specs.slice(1).some(row=>row.has(key))).slice(0,6);
  const attributeEntries = (items: unknown): [string, string][] => Array.isArray(items)
    ? items
        .filter((item: any) => item?.active !== false && item?.title && item?.description)
        .map((item: any) => [String(item.title), String(item.description)])
    : [];
  const sideAttributeEntries = attributeEntries(product.sideAttributes);
  const technicalAttributeEntries = attributeEntries(productSpecs(product));
  const description = product.description?.trim() || productCopy(product).body;
  const guide = productGuide(product.categoryAlt || product.category);
  const details = (product.longDescription ?? "").split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph && paragraph !== description);

  const whatsappMesaj = `Merhaba, ${product.name} ürünü hakkında bilgi almak istiyorum.${product.code ? ` Ürün Kodu: ${product.code}` : ""}`;
  const whatsappUrl = buildWhatsAppUrl(whatsappMesaj, productWhatsApp);

  return (
    <div className="overflow-x-hidden">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: product.name,
            "@id": canonical + "#webpage",
            inLanguage: "tr-TR",
            keywords: [product.brand, product.categoryAlt || product.category, product.code].filter(Boolean),
            description: description || details[0] || productSearchDescription(product),
            primaryImageOfPage: product.image
              ? { "@type": "ImageObject", url: new URL(product.image, siteConfig.siteUrl).toString() }
              : undefined,
            url: canonical,
            isPartOf: { "@id": websiteId },
          },
          breadcrumbSchema([
            { name: "Ana Sayfa", url: "/" },
            { name: "Ürünler", url: "/urunler" },
            { name: product.name, url: canonical },
          ]),
        ]}
      />

      {/* ── 1. Ürün Tanıtım — Galeri + Bilgi Kartları ── */}
      <section className="bg-white pt-6 pb-12 md:pt-10 md:pb-20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-50 rounded-full blur-[120px] opacity-40 -z-10 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-[120px] opacity-40 -z-10 pointer-events-none" />

        <Container>
          {/* Breadcrumbs */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400 mb-8 border-b border-slate-100 pb-4">
            <Link href="/" className="hover:text-cyan-600 transition-colors">Ana Sayfa</Link>
            <span className="text-slate-300">/</span>
            <Link href="/urunler" className="hover:text-cyan-600 transition-colors">Ürünler</Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-600 font-extrabold truncate max-w-[180px] sm:max-w-none">{product.name}</span>
          </div>

          <div className="grid gap-10 lg:gap-16 lg:grid-cols-2 xl:items-center">
          {/* Sol: Ürün Görseli / Galeri */}
          <div className="flex items-center justify-center w-full min-w-0">
            <ProductImageGallery
              productName={product.imageAlt || product.name}
              mainImage={product.image}
              gallery={product.gallery}
            />
          </div>

          {/* Sağ: Ürün Bilgileri */}
          <article className="space-y-6 w-full min-w-0">
            {/* Kategori + Marka Badges */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-700 text-xs font-black px-3 py-1.5 uppercase tracking-wider">
                <Tag className="h-3 w-3" />
                {product.categoryAlt || product.category}
              </span>
              {product.brand && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600 text-xs font-black px-3 py-1.5">
                  <Sparkles className="h-3 w-3" />
                  {product.brand}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-ink leading-tight break-words">
              {product.name}
            </h1>
            {description && <p className="text-base leading-7 text-ink-muted">{description}</p>}
            {guide && (
              <aside className="rounded-2xl bg-slate-50 p-5">
                <h2 className="font-bold text-ink">{guide.question}</h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{guide.answer}</p>
                <Link prefetch={false} href={guide.href} className="mt-3 inline-block text-sm font-bold text-primary-700 underline underline-offset-4">{guide.label}</Link>
              </aside>
            )}

            {/* Garanti & Kod Bilgisi */}
            <div className="flex flex-wrap gap-3">
              {Boolean(product.garantiAy && product.garantiAy > 0) && (
                <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold border bg-blue-50 border-blue-200 text-blue-700">
                  <ShieldCheck className="h-4 w-4" />
                  {product.garantiAy} Ay Garanti
                </div>
              )}

              {product.code && (
                <div className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border bg-slate-50 border-slate-200 text-slate-600">
                  <HardDrive className="h-4 w-4" />
                  Kod: {product.code}
                </div>
              )}
            </div>

            {/* Fiyat alanı kasıtlı olarak kaldırıldı */}

            {/* Ürüne özel etiket/değer kartları */}
            {sideAttributeEntries.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sideAttributeEntries.map(([ad, deger]) => (
                  <div
                    key={ad}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-3 hover:border-cyan-200 hover:bg-cyan-50/50 transition-colors"
                  >
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 truncate">
                      {ad}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-ink leading-snug break-words">
                      {String(deger)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* CTA */}
            <div className="pt-2">
              <a
                href={whatsappUrl} data-quote="true"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center justify-center gap-3 px-8 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-extrabold text-base shadow-xl shadow-[#25D366]/20 hover:scale-[1.03] active:scale-[0.97] transition-all w-full sm:w-auto"
              >
                <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.008c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                WhatsApp&apos;tan Teklif Al
              </a>
            </div>
          </article>
          </div>
        </Container>
      </section>

      {details.length > 0 && (
        <section className="border-t border-slate-100 bg-white py-10 md:py-14">
          <Container>
            <div className="mx-auto max-w-4xl">
              <h2 className="text-2xl font-bold text-ink">Ürün açıklaması</h2>
              <div className="mt-4 space-y-3 break-words text-base leading-7 text-ink-muted">
                {details.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line">{paragraph}</p>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── 2. Tüm Teknik Özellikler ── */}
      {technicalAttributeEntries.length > 0 && (
        <section className="bg-slate-50/60 py-12 md:py-20 border-t border-b border-slate-100">
          <Container>
            <div className="mb-8 md:mb-12 text-center max-w-2xl mx-auto">
              <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-600">
                TEKNİK VERİLER
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-ink">
                Teknik Özellikler
              </h2>
            </div>

            {/* Özellik Tablosu */}
            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              {technicalAttributeEntries.map(([ad, deger], index) => (
                <div
                  key={ad}
                  className={`flex items-start gap-4 px-5 py-4 ${
                    index !== technicalAttributeEntries.length - 1
                      ? "border-b border-slate-100"
                      : ""
                  } ${index % 2 === 0 ? "bg-white" : "bg-slate-50/40"} hover:bg-cyan-50/30 transition-colors group`}
                >
                  <CheckSquare className="h-4 w-4 shrink-0 text-cyan-500 mt-0.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                  <div className="flex-1 min-w-0 grid sm:grid-cols-2 gap-1 sm:gap-4">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-500 uppercase tracking-wide break-words">
                      {ad}
                    </span>
                    <span className="text-sm font-bold text-ink break-words">
                      {String(deger)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}



      {/* ── 4. İlgili Ürünler ── */}
      {ilgiliUrunler.length > 0 && (
        <section className="bg-surface py-12 md:py-20 border-b border-border">
          <Container>
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-600">
                  TAMAMLAYICI ÜRÜNLER
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-ink">
                  Benzer modeller
                </h2>
              </div>
              <Link
                href="/urunler"
                className="inline-flex items-center gap-1 text-sm font-extrabold text-primary-600 hover:text-primary-500 transition-colors w-max"
              >
                Tüm ürünleri gör <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <details className="mb-6 rounded-xl border bg-white p-4">
              <summary className="cursor-pointer font-bold">Modelleri karşılaştır</summary>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead><tr><th className="p-2">Model</th><th>Marka</th><th>Ürün kodu</th><th>Garanti</th>
                    {commonSpecs.map(key=><th key={key} className="p-2">{key}</th>)}
                  </tr></thead>
                  <tbody>{comparison.map((item,i)=><tr key={item.slug} className="border-t first:bg-cyan-50">
                    <th className="min-w-48 p-2">{i===0 ? item.name : <Link prefetch={false} href={"/urunler/"+item.slug} className="underline">{item.name}</Link>}</th>
                    <td className="p-2">{item.brand || "—"}</td><td className="p-2">{item.code || "—"}</td>
                    <td className="p-2">{item.garantiAy ? item.garantiAy+" ay" : "—"}</td>
                    {commonSpecs.map(key=><td key={key} className="p-2">{specs[i].get(key) || "—"}</td>)}
                  </tr>)}</tbody>
                </table>
              </div>
              <p className="mt-3 text-xs">Çizgi, o model için bilgi girilmediğini gösterir.</p>
            </details>
            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {ilgiliUrunler.map((item) => (
                <ProductCard key={item.slug} product={item as any} whatsappPhone={catalogWhatsApp} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* ── 5. CTA ── */}
      <section className="bg-white py-12 md:py-20">
        <Container>
          <div className="rounded-[32px] md:rounded-[40px] primesec-navy-surface p-6 sm:p-10 md:p-16 text-white relative overflow-hidden">
            <div className="relative z-10 grid gap-6 md:gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-primary-600 text-xs font-semibold uppercase tracking-wider mb-4 sm:mb-6">
                  <ClipboardCheck className="h-4 w-4" /> Ücretsiz Danışmanlık
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight leading-tight text-white">
                  {product.name} İçin Teklif Alın
                </h2>
                <p className="mt-4 max-w-2xl text-white/80 text-sm sm:text-base md:text-lg">
                  Bu ürün hakkında detaylı bilgi, teknik destek ve kurulum seçenekleri için WhatsApp&apos;tan bize ulaşın.
                </p>
              </div>
              <div className="mt-4 lg:mt-0">
                <a
                  href={whatsappUrl} data-quote="true"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full sm:w-auto sm:inline-flex items-center justify-center rounded-2xl font-extrabold h-14 px-8 text-base bg-white text-primary-600 transition-all duration-200 hover:bg-cyan-100 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
                >
                  WhatsApp&apos;tan Teklif Al
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
