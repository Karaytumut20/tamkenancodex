import { notFound, redirect } from "next/navigation";
import { CorporateTemplate } from "@/components/templates/CorporateTemplate";
import { ServiceTemplate } from "@/components/templates/ServiceTemplate";
import { serviceGuidance } from "@/data/service-guidance";
import { buildMetadata, isIndexableEntry } from "@/lib/seo";
import { getBlogPosts, getCorporatePages, getServices, getServiceAreas, getProducts, getOksidCardIndex, getSiteSettings } from "@/lib/db";

export const revalidate = 3600;

async function getAllPages() {
  const [dbServices, dbAreas] = await Promise.all([getServices(), getServiceAreas()]);
  return [
    ...dbServices.map((page) => ({ ...page, type: "service" as const })),
    ...dbAreas.map((page) => ({ ...page, type: "location" as const }))
  ];
}

export async function generateStaticParams() {
  const [allDbPages, corporatePages] = await Promise.all([getAllPages(), getCorporatePages()]);
  return [
    ...allDbPages.map((page) => ({ slug: page.slug.split("/") })),
    ...corporatePages.map((page) => ({ slug: page.slug.split("/") })),
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params;
  const slug = slugParts.join("/");
  
  const [allDbPages, corporatePages] = await Promise.all([getAllPages(), getCorporatePages()]);
  const page = allDbPages.find((item) => item.slug === slug) ?? corporatePages.find((item) => item.slug === slug);
  
  if (!page) return {};
  return buildMetadata({
    title: slug === "istanbul-kamera-sistemleri" && page.metaTitle === "İstanbul Kamera Sistemleri"
      ? "İstanbul Kamera Sistemleri | Ev ve İş Yeri Kurulumu" : page.metaTitle,
    description: page.description,
    path: `/${slug}`,
    image: page.heroImage,
    robotsIndex: page.robotsIndex,
    robotsFollow: page.robotsFollow,
    canonicalUrl: page.canonicalUrl,
    ogTitle: page.ogTitle,
    ogDescription: page.ogDescription,
    twitterTitle: page.twitterTitle,
    twitterDescription: page.twitterDescription,
    twitterImage: page.twitterImage,
  });
}

export default async function CatchAllPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params;
  const slug = slugParts.join("/");
  
  const allDbPages = await getAllPages();
  const page = allDbPages.find((item) => item.slug === slug);
  if (page) {
    if (page.redirectTo) redirect(page.redirectTo);

    const guides = serviceGuidance[slug] ? getBlogPosts() : Promise.resolve([]);
    const settingsPromise = getSiteSettings();
    // Fetch and combine local and Oksid products
    let dbProducts: any[] = [];
    let oksidProducts: any[] = [];
    try {
      [dbProducts, oksidProducts] = await Promise.all([getProducts(), getOksidCardIndex()]);
    } catch (err) {
      console.error("[CatchAllPage] related products fetch error:", err);
    }
    const allProducts = [
      ...dbProducts.map((p) => ({
        ...p,
        id: p.id,
        slug: p.slug,
        name: p.name || p.title || "",
        category: p.category || "",
        brand: p.brand || "",
        image: p.image || p.image_url || "/images/alarm-sistemi.svg",
        tags: Array.isArray(p.tags) ? p.tags : [],
        description: p.description || "",
      })),
      ...oksidProducts.map((p: any) => ({
        ...p,
        id: p.id,
        slug: p.slug,
        name: p.name || p.urun_adi || "",
        category: p.kategori_ana || p.category || "",
        brand: p.marka || p.brand || "",
        image: p.image || (p.resimler && p.resimler[0]) || "/images/alarm-sistemi.svg",
        tags: Array.isArray(p.tags) ? p.tags : [],
        description: p.description || "",
      })),
    ];

    const relatedProductIds = page.relatedProductIds || [];
    let featuredProducts = relatedProductIds.length > 0
      ? allProducts.filter((p) => relatedProductIds.includes(p.id))
      : [];

    if (featuredProducts.length === 0) {
      const category = page.category.toLocaleLowerCase("tr-TR");
      const categoryKeyword = category === "kamera sistemleri" ? "kamera" : category === "alarm sistemleri" ? "alarm" : null;
      featuredProducts = allProducts.filter((product) => {
        const productCategory = product.category.toLocaleLowerCase("tr-TR");
        return productCategory === category || (categoryKeyword && productCategory.includes(categoryKeyword));
      }).slice(0, 4);
    }

    const [settings, posts] = await Promise.all([settingsPromise, guides]);
    const publishedGuides = posts.filter(post => isIndexableEntry(post, `/blog/${post.slug}`))
      .map(post => `/blog/${post.slug}`);
    return <ServiceTemplate publishedGuides={publishedGuides} page={page} kind={page.type} featuredProducts={featuredProducts} whatsappPhone={settings.whatsapp} />;
  }
  
  const corporatePages = await getCorporatePages();
  const corporate = corporatePages.find((item) => item.slug === slug);
  if (corporate) {
    if (corporate.redirectTo) redirect(corporate.redirectTo);
    return <CorporateTemplate page={corporate} />;
  }
  
  notFound();
}
