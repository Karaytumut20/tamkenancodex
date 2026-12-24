import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/data/schemas";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { buildMetadata } from "@/lib/seo";
import { getBlogPosts } from "@/lib/db";

// Blog posts may also be published directly from Supabase SQL Editor.
// Always read the current published list instead of serving a stale ISR page.
export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Güvenlik Sistemleri Blog | PrimeSec Teknoloji",
  description: "Alarm, kamera, akıllı ev, yangın güvenliği, PDKS ve yerel güvenlik rehberleri için PrimeSec blog yazıları.",
  path: "/blog",
});

export default async function BlogPage() {
  const dbPosts = await getBlogPosts();
  const categories = Array.from(new Set(dbPosts.map((post) => post.category)));

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Ana Sayfa", url: "/" }, { name: "Blog", url: "/blog" }])} />
      <PageHero title="Güvenlik Sistemleri Blog" description="Alarm, kamera, akıllı ev, yangın güvenliği ve yerel güvenlik rehberleriyle doğru sistemi seçmenizi kolaylaştırıyoruz." crumbs={[{ label: "Blog", href: "/blog" }]} />
      <section className="bg-surface py-12">
        <Container>
          <BlogGrid posts={dbPosts.map(({ slug, title, description, category, image, readTime }) => ({ slug, title, description, category, image, readTime }))} categories={categories} />
        </Container>
      </section>
    </>
  );
}
