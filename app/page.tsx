import Link from "next/link";
import { BrandChips } from "@/components/home/BrandChips";
import { Hero } from "@/components/home/Hero";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { ServiceGrid } from "@/components/home/ServiceGrid";
import { PlanBanner } from "@/components/home/PlanBanner";
import { SystemBuilderCTA } from "@/components/home/SystemBuilderCTA";
import { WhyPrimeSec } from "@/components/home/WhyPrimeSec";
import { FaqBlog } from "@/components/home/FaqBlog";
import { HomePopup } from "@/components/home/HomePopup";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/Container";
import { organizationId, websiteId } from "@/data/schemas";
import { buildMetadata } from "@/lib/seo";
import { businessCameraPath, siteConfig } from "@/data/site";
import { getBlogPosts, getSiteContentBlock, getHomepageProductCards, getHomepageServicesData, getHomepageFaqs, getSiteSettings } from "@/lib/db";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "İstanbul Kamera ve Alarm Sistemleri | PrimeSec Teknoloji",
  description: "İstanbul ve Kocaeli’de ev ve iş yerleri için CCTV kamera, hırsız alarmı ve yangın ihbar sistemi kurulumu. PrimeSec Teknoloji’den keşif ve teklif alın.",
});

const installationLinks = [
  { label: "Kamera kayıt süresi hesaplama", href: "/blog/guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir" },
  { label: "Kamera kurulum maliyeti hesaplama", href: "/blog/kamera-sistemi-kurulum-maliyeti" },
  { label: "Kablolu ve kablosuz alarm maliyetleri", href: "/blog/kablolu-kablosuz-alarm-maliyet-karsilastirmasi" },
  { label: "İstanbul güvenlik kamerası kurulumu", href: "/istanbul-kamera-sistemleri" },
  { label: "Tuzla kamera sistemleri", href: "/tuzla-kamera-sistemleri" },
  { label: "Kocaeli kamera sistemleri", href: "/kocaeli-kamera-sistemleri" },
  { label: "Gebze kamera kurulumu", href: "/gebze-kamera-sistemleri" },
  { label: "İş yeri kamera sistemi kurulumu", href: businessCameraPath },
  { label: "Kocaeli güvenlik sistemleri", href: "/kocaeli-guvenlik-sistemleri" },
  { label: "Ev alarm sistemleri", href: "/alarm-sistemleri/ev-alarm-sistemleri" },
  { label: "İş yeri alarm sistemleri", href: "/alarm-sistemleri/is-yeri-alarm-sistemleri" },
  { label: "Akıllı ev sistemleri", href: "/akilli-ev-sistemleri" },
  { label: "GPS araç ve filo takip sistemleri", href: "/arac-takip-sistemleri" },
  { label: "Yangın ihbar sistemi kurulumu", href: "/yangin-ihbar-sistemleri" },
  { label: "IP kamera kurulumu", href: "/kamera-sistemleri/ip-kamera" },
];

export default async function HomePage() {
  const [dbPosts, heroContent, featuredProducts, servicesData, faqs, settings] = await Promise.all([
    getBlogPosts(),
    getSiteContentBlock("home.hero"),
    getHomepageProductCards(),
    getHomepageServicesData(),
    getHomepageFaqs(),
    getSiteSettings()
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "PrimeSec Teknoloji Ana Sayfa",
          description: settings.description,
          url: `${siteConfig.siteUrl}/`,
          about: { "@id": organizationId },
          isPartOf: { "@id": websiteId },
        }}
      />
      <Hero content={heroContent} />
      <ServiceGrid dynamicData={servicesData} />
      <section className="border-b border-border bg-white py-10 md:py-14" aria-labelledby="kurulum-hizmetleri">
        <Container>
          <h2 id="kurulum-hizmetleri" className="text-2xl font-extrabold text-ink">Kurulum hizmetleri ve hizmet bölgeleri</h2>
          <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {installationLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="font-semibold text-primary-700 underline underline-offset-4 hover:text-primary-900">{label}</Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <PlanBanner whatsappPhone={settings.whatsapp} />
      {featuredProducts.length > 0 && <ProductCarousel initialProducts={featuredProducts} />}
      <SystemBuilderCTA />
      <BrandChips />
      <WhyPrimeSec />
      <FaqBlog initialBlogPosts={dbPosts.filter(post => !post.redirectTo && post.robotsIndex !== "noindex").slice(0, 6).map(({ slug, title, category, image }) => ({ slug, title, category, image }))} initialFaqs={faqs} whatsappPhone={settings.whatsapp} />
      <HomePopup
        active={settings.popupActive}
        title={settings.popupTitle}
        content={settings.popupContent}
        imageUrl={settings.popupImageUrl}
        buttonLabel={settings.popupButtonLabel}
        buttonUrl={settings.popupButtonUrl}
        cooldownMinutes={settings.popupCooldown}
      />
    </>
  );
}
