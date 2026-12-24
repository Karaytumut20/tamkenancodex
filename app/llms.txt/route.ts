import { bayifiProfileUrl, googleBusinessProfileUrl } from "@/data/site";
import { getBlogPosts, getServiceAreas, getServices, getSiteSettings } from "@/lib/db";
import { isIndexableEntry, resolveCanonicalUrl } from "@/lib/seo";

export const revalidate = 3600;

function link(title: string, path: string) {
  return `- [${title.replace(/[\r\n]+/g, " ").replaceAll("[", "\\[").replaceAll("]", "\\]")}](${resolveCanonicalUrl(path)})`;
}

export async function GET() {
  const [settings, services, posts, areas] = await Promise.all([getSiteSettings(), getServices(), getBlogPosts(), getServiceAreas()]);
  const serviceLinks = services
    .filter((service) => isIndexableEntry(service, `/${service.slug}`))
    .map((service) => link(service.title, `/${service.slug}`));
  const guideLinks = posts
    .filter((post) => isIndexableEntry(post, `/blog/${post.slug}`))

    .map((post) => link(post.title, `/blog/${post.slug}`));

  const body = [
    `# ${settings.name}`,
    "",
    `> ${settings.description.replace(/[\r\n]+/g, " ")}`,
    "",
    "## Firma ve iletişim",
    link("Ana sayfa", "/"),
    link("PrimeSec Teknoloji firma bilgileri", "/hakkimizda"),
    link("İletişim ve keşif talebi", "/iletisim"),
    link("Proje referansları", "/referanslarimiz"),
    `- [Bayifi firma profili](${bayifiProfileUrl})`,
    `- [Google Haritalar firma profili](${googleBusinessProfileUrl})`,
    `- Telefon: ${settings.phone}`,
    `- E-posta: ${settings.email}`,
    "",
    "## Hizmetler",
    ...serviceLinks,
    "",
    "## Hizmet bölgeleri",
    ...areas.filter(area => isIndexableEntry(area, `/${area.slug}`))
      .map(area => link(area.title, `/${area.slug}`)),
    "",
    "## Katalog ve rehberler",
    link("Ürün kataloğu", "/urunler/katalog"),
    link("Sıkça sorulan sorular", "/sikca-sorulan-sorular"),
    link("Blog ve kurulum rehberleri", "/blog"),
    ...guideLinks,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
