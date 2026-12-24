import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Zap,
  Cpu,
  Eye,
  Settings,
  Shield,
  Activity,
  Layers,
  ArrowUpRight,
  HelpCircle,
  Sparkles
} from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/templates/PageHero";
import { ProductCard } from "@/components/products/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import { breadcrumbSchema, faqSchema, organizationId } from "@/data/schemas";
import { areaPlans } from "@/data/area-plans";
import { serviceGuidance } from "@/data/service-guidance";
import { type ServicePage } from "@/data/services";
import { resolveCanonicalUrl } from "@/lib/seo";
import { whatsappUrl } from "@/lib/whatsapp";

// Helper function to map a service category to a decorative accent color/icon
const getServiceVisuals = (category: string) => {
  switch (category) {
    case "Alarm Sistemleri":
      return { icon: Shield, color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20" };
    case "Kamera Sistemleri":
      return { icon: Eye, color: "text-cyan-400", bg: "bg-cyan-400/10", border: "border-cyan-400/20" };
    case "Akıllı Ev Sistemleri":
      return { icon: Zap, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" };
    default:
      return { icon: Cpu, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" };
  }
};

export function ServiceTemplate({
  page,
  kind = "service",
  featuredProducts = [],
  whatsappPhone,
  publishedGuides,
}: {
  page: ServicePage & {
    heroTitle?: string;
    heroDescription?: string;
    introTitle?: string;
    introContent?: string;
    relatedProductIds?: string[];
    canonicalUrl?: string;
    deepDive?: { title: string; text: string }[];
  };
  kind?: "service" | "location" | "corporate";
  featuredProducts?: any[];
  whatsappPhone: string;
  publishedGuides: string[];
}) {
  const products = featuredProducts;
  const href = `/${page.slug}`;
  const canonical = resolveCanonicalUrl(href, page.canonicalUrl);
  const guidance = serviceGuidance[page.slug];
  const areaPlan = kind === "location" ? areaPlans[page.slug] : undefined;
  const serviceLink = page.slug.includes("kamera") ? "/kamera-sistemleri"
    : page.slug.includes("alarm") ? "/alarm-sistemleri" : "/kendi-sistemini-tasarla";
  const crumbs = [
    ...(href.startsWith("/kamera-sistemleri/") ? [{ label: "Kamera Sistemleri", href: "/kamera-sistemleri" }] : []),
    ...(href.startsWith("/alarm-sistemleri/") ? [{ label: "Alarm Sistemleri", href: "/alarm-sistemleri" }] : []),
    { label: page.title, href },
  ];
  const visuals = getServiceVisuals(page.category);
  const IconComponent = visuals.icon;
  const serviceWhatsappHref = whatsappUrl(`Merhaba, PrimeSec Teknoloji web sitenizde yer alan hizmet hakkında bilgi almak istiyorum.

Hizmet: ${page.title}
Sayfa URL: ${siteConfig.siteUrl}${href}

Bu hizmet için detaylı bilgi ve teklif alabilir miyim?`, whatsappPhone);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${canonical}#service`,
      name: page.title,
      description: page.description,
      serviceType: page.category,
      provider: { "@id": organizationId },
      areaServed: page.areaServed ?? (kind === "location" ? page.title.split(" ")[0] : ["İstanbul", "Kocaeli"]),
      url: canonical,
    },
    breadcrumbSchema([
      { name: "Ana Sayfa", url: "/" },
      ...crumbs.map((crumb) => ({ name: crumb.label, url: crumb.href === href ? canonical : crumb.href })),
    ]),
    ...(page.faqs.length > 0 ? [faqSchema(page.faqs)] : []),
  ];

  const copy = buildServiceCopy(page, kind);
  const introParagraphs = page.introContent
    ? page.introContent.split("\n\n").map((p) => p.trim()).filter(Boolean)
    : areaPlan ? [areaPlan[1]] : copy.overview;

  const deepDiveBlocks = page.deepDive && page.deepDive.length === 3
    ? page.deepDive
    : copy.deepDive;

  return (
    <>
      <JsonLd data={schema} />
      
      {/* ── Page Hero ── */}
      <PageHero 
        title={page.heroTitle || page.title} 
        description={page.heroDescription || page.description} 
        crumbs={crumbs}
      />

      {/* ── 1. Introduction Showcase Section ── */}
      <section className="bg-white py-16 md:py-20 border-t border-border">
        <Container className="grid gap-12 xl:grid-cols-12 xl:items-center">
          {/* Left: Detail copy */}
          <article className="xl:col-span-7 space-y-6 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-white text-primary-700 text-xs font-extrabold tracking-wide uppercase">
              <Sparkles className="h-3.5 w-3.5" /> Detaylı Hizmet Rehberi
            </div>
            
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-ink leading-tight">
              {page.introTitle || (!page.introContent && areaPlan?.[0]) || `${page.title} nasıl planlanmalı?`}
            </h2>
            
            <div className="space-y-5 text-[17px] leading-8 text-ink-muted">
              {introParagraphs.map((paragraph, index) => (
                <p key={index} className={index === 0 ? "text-lg font-medium text-ink/90 leading-relaxed" : ""}>
                  {paragraph}
                </p>
              ))}
            </div>
            {page.slug === "tuzla-kamera-sistemleri" && (
              <div className="space-y-3 border-t border-border pt-6">
                <h3 className="text-xl font-bold">Tuzla’da kamera montajı için hangi bilgiler gerekli?</h3>
                <p>Depo veya fabrika için vardiya saatlerini, araç girişlerini ve yükleme noktalarını belirtin. Ev kurulumunda giriş kapısı ile bahçe arasındaki mesafeyi ve gece aydınlatmasını not edin. Teklifte dış ortam kameralarını, kablo metrajını ve montaj işçiliğini ayrı ayrı isteyin.</p>
                <Link href="/blog/kamera-sistemi-kurulum-maliyeti" className="font-semibold underline">Kamera kurulum bütçenizi hesaplayın</Link>
              </div>
            )}
            {page.slug === "kocaeli-kamera-sistemleri" && (
              <div className="space-y-3 border-t border-border pt-6">
                <h3 className="text-xl font-bold">Fabrika ve depo için kayıt kapasitesi nasıl belirlenir?</h3>
                <p>Mal kabulde bir teslimatın kaç gün sonra kontrol edildiğini belirleyin. Örneğin sevkiyatlar ay sonunda karşılaştırılıyorsa ilk günün görüntülerine o tarihte de erişmeniz gerekir. Teklifte kullanılabilir disk alanını ve her kamera için varsayılan veri hızını sorun.</p>
                <Link href="/blog/guvenlik-kamerasi-kayit-suresi-nasil-hesaplanir" className="font-semibold underline">Kamera sayısına göre kayıt süresini hesaplayın</Link>
              </div>
            )}
            {page.slug === "istanbul-kamera-sistemleri" && (
              <div className="space-y-3 border-t border-border pt-6">
                <h3 className="text-xl font-bold">İstanbul’da kurumsal kamera kurulumu nasıl planlanır?</h3>
                <p>Her şube için mevcut kamera modellerini, kablo tipini ve kayıt cihazının boş kanallarını listeleyin. CCTV montajı teklifinde hangi bağlantıların yeniden kullanılacağını, IP kamera kurulumu için hangi noktalara ağ hattı çekileceğini ayrı ayrı işaretletin. Canlı görüntüyü ve eski kayıtları kimlerin açabileceğini şube bazında belirleyin.</p>
                <Link href="/kamera-sistemleri/is-yeri-kamera-kurulumu" className="font-semibold underline">İş yeri güvenlik kamerası kurulumunu inceleyin</Link>
              </div>
            )}
            {areaPlan && (
              <Link href={serviceLink} className="inline-block font-semibold text-primary-700 underline underline-offset-4">
                {serviceLink === "/kamera-sistemleri" ? "Kamera sistemlerini karşılaştırın" : serviceLink === "/alarm-sistemleri" ? "Alarm sistemlerini inceleyin" : "Güvenlik sisteminizi planlayın"}
              </Link>
            )}
            {guidance && (
              <div className="space-y-3 border-t border-border pt-6">
                <h3 className="text-xl font-bold text-ink">{guidance.title}</h3>
                <p className="text-base leading-7 text-ink-muted">{guidance.text}</p>
                {guidance.comparison && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-ink">Kamera kurulum tekliflerini karşılaştırın</h4>
                    <dl className="divide-y divide-border rounded-xl border border-border px-4">
                      {guidance.comparison.map(({ label, detail }) => (
                        <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-3">
                          <dt className="font-semibold text-ink">{label}</dt>
                          <dd className="text-sm leading-6 text-ink-muted">{detail}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                <ul className="flex flex-wrap gap-x-5 gap-y-3">
                  {[guidance.link, ...(guidance.related ?? [])].filter(({ href }) => !href.startsWith("/blog/") || publishedGuides.includes(href)).map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className="font-semibold text-primary-700 underline underline-offset-4">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          {/* Right: Premium Glassmorphic Graphic Panel */}
          <div className="xl:col-span-5 relative group">
            <div className="absolute inset-0 bg-white rounded-[32px] blur-2xl -z-10 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="relative overflow-hidden rounded-[32px] border border-border bg-[#FFFFFF] p-6 flex flex-col justify-between min-h-[380px]">
              {/* Full Image */}
              <div className="relative w-full h-[280px] overflow-hidden rounded-2xl bg-slate-50 flex items-center justify-center">
                <Image
                  src={page.heroImage}
                  alt={page.title}
                  fill
                  className={cn(
                    "group-hover:scale-105 transition-transform duration-500",
                    page.heroImage.startsWith("http") ? "object-cover" : "object-contain p-8"
                  )}
                  sizes="(min-width: 1280px) 36vw, 100vw"
                />
              </div>

              {/* CTA inside panel */}
              <div className="mt-6 w-full">
                <ButtonLink
                  href={serviceWhatsappHref}
                  variant="whatsapp"
                  className="w-full justify-center text-white font-extrabold shadow-lg shadow-[#25D366]/20"
                >
                  <svg className="h-4 w-4 fill-current mr-2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.008c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  WhatsApp'tan Teklif Al
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 2. Benefits Deck (Dark and High Contrast) ── */}
      <section className="hero-bg py-16 md:py-24 relative overflow-hidden text-white border-t border-b border-white/5">
        {/* Radial Glow */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[50vh] bg-[radial-gradient(circle_at_center,rgba(0,102,255,0.15),transparent_70%)] blur-[100px]" />
        </div>

        <Container className="relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-cyan-400">NEDEN PRIME-SEC?</span>
            <h2 className="mt-4 text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">
              Kazanacağınız Benzersiz Avantajlar
            </h2>
            <p className="mt-4 text-white/70 text-base md:text-lg">
              Sadece bir güvenlik sistemi satın almıyorsunuz; hayatınızı kolaylaştıran, kesintisiz çalışan bir konfor ve koruma kalkanı elde ediyorsunuz.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {page.benefits.map((benefit, index) => {
              const title = typeof benefit === "string" ? benefit : (benefit as any)?.title || "";
              const description = typeof benefit === "string" 
                ? "PrimeSec Teknoloji bu avantajı doğru konumlandırma, kaliteli kablolama ve üstün servis süreciyle sürekli kılar."
                : (benefit as any)?.description || "";

              const icons = [ShieldCheck, Zap, Layers, Activity];
              const Icon = icons[index % icons.length];
              return (
                <div
                  key={title + index}
                  className="rounded-3xl border border-border bg-[#FFFFFF] p-6 hover:border-cyan-400 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <div className="h-12 w-12 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-ink tracking-tight">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-ink-muted">
                      {description || "PrimeSec Teknoloji bu avantajı doğru konumlandırma, kaliteli kablolama ve üstün servis süreciyle sürekli kılar."}
                    </p>
                  </div>

                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── 3. Structured Use Cases Grid ── */}
      <section className="bg-surface py-16 md:py-20 border-b border-border">
        <Container className="grid gap-12 xl:grid-cols-12 xl:items-center">
          <div className="xl:col-span-5 space-y-6">
            <span className="text-xs font-extrabold uppercase tracking-widest text-primary-600">KULLANIM ALANLARI</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-ink leading-tight">
              İhtiyaca Göre Planlanan Güvenlik Mimarisi
            </h2>
            <p className="text-lg leading-8 text-ink-muted">
              Her alanın giriş noktası, risk seviyesi ve günlük kullanım ritmi farklıdır. Standart paket mantığını bir kenara bırakıyor, mekana göre çözüm üretiyoruz.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:col-span-7">
            {page.useCases.map((item, index) => {
              const title = typeof item === "string" ? item : (item?.title || "");
              const description = typeof item === "string" || !item?.description
                ? "PrimeSec ekibi tarafından bu alandaki tüm kör noktalar ve sızma riski olan yerler analiz edilir."
                : item.description;
              const keyStr = typeof item === "string" ? item : (item?.title || index.toString());
              return (
                <div
                  key={keyStr}
                  className="flex items-start gap-4 rounded-2xl border border-border bg-[#FFFFFF] p-5 hover:border-cyan-500 transition-all duration-300"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-primary-600 font-extrabold text-lg">
                    0{index + 1}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-ink text-base">{title}</h4>
                    <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── 4. Deep Dive Informative Blocks ── */}
      <section className="bg-white py-16 md:py-20 border-b border-border">
        <Container className="grid gap-8 lg:grid-cols-3">
          {deepDiveBlocks.map((block) => (
            <article
              key={block.title}
              className="rounded-[32px] border border-border bg-[#FFFFFF] p-8 hover:border-cyan-500 transition-all duration-300 group"
            >
              <div className="h-2.5 w-12 primesec-navy-action rounded-full mb-6 group-hover:w-20 transition-all duration-300" />
              <h3 className="text-2xl font-extrabold tracking-tight text-ink">{block.title}</h3>
              <p className="mt-4 text-base leading-7 text-ink-muted">{block.text}</p>
            </article>
          ))}
        </Container>
      </section>

      {/* ── 5. Dynamic Roadmap / Stepper ── */}
      <section className="bg-surface py-16 md:py-24 border-b border-border">
        <Container>
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-primary-600">SÜREÇ AKIŞI</span>
            <h2 className="mt-4 text-3xl md:text-5xl font-black tracking-tight text-ink">
              Adım Adım Proje Sürecimiz
            </h2>
            <p className="mt-4 text-ink-muted text-base md:text-lg">
              Sisteminizi başından sonuna kadar şeffaf, kontrol edilebilir ve kusursuz şekilde teslim ediyoruz.
            </p>
          </div>

          <div className="relative grid gap-6 grid-cols-2 sm:gap-6 md:grid-cols-4">
            {/* Connecting line — starts at center of circle 1, ends at center of circle 4 */}
            <div className="absolute top-[24px] left-[12.5%] right-[12.5%] h-[2px] bg-border hidden md:block" />

            {page.process.map((step, index) => {
              const stepTitle = typeof step === "string" ? step : (step as any)?.title || "";
              return (
                <div key={stepTitle + index} className="relative z-10 flex flex-col items-center text-center group">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl primesec-navy-action text-white font-black group-hover:scale-110 transition-transform duration-300">
                    {index + 1}
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-ink">{stepTitle}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-muted">
                    PrimeSec bu aşamayı net kalite kriterleriyle yönetir ve teslimat raporunu sizinle paylaşır.
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── 6. Recommended Products Carousel / Section ── */}
      <section className="bg-white py-16 md:py-20 border-b border-border">
        <Container>
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-primary-600">ÜRÜN KATALOĞU</span>
              <h2 className="mt-2 text-3xl md:text-4xl font-extrabold text-ink">
                {products.length > 0 ? "Bu Hizmet İçin Öne Çıkan Ürünlerimiz" : "Güvenlik Sistemi Ürünleri"}
              </h2>
            </div>
            <Link
              href="/urunler"
              className="inline-flex items-center gap-1 text-sm font-extrabold text-primary-600 hover:text-cyan-500 transition-colors"
            >
              Tüm ürünleri gör <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} whatsappPhone={whatsappPhone} />
            ))}
          </div>
        </Container>
      </section>

      {/* ── 7. FAQ & Help Section ── */}
      <section className="bg-surface py-16 md:py-20 border-b border-border">
        <Container className="grid gap-12 xl:grid-cols-12">
          {/* Left Column Info */}
          <div className="xl:col-span-5 space-y-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary-600 border border-primary-100">
              <HelpCircle className="h-6 w-6" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-ink leading-tight">
              Merak Edilen Sıkça Sorulan Sorular
            </h2>
            <p className="text-lg leading-8 text-ink-muted">
              Hizmetlerimizle ilgili aklınıza takılabilecek genel soruların yanıtlarını hazırladık. Daha fazlası için her zaman desteğe hazırız.
            </p>
          </div>

          {/* Right Column Accordion Layout */}
          <div className="xl:col-span-7 space-y-4">
            {page.faqs.map((faq) => (
              <div key={faq.question} className="rounded-3xl border border-border bg-[#FFFFFF] p-6 md:p-8 hover:border-cyan-500 transition-colors duration-200">
                <h3 className="text-lg md:text-xl font-bold text-ink leading-snug">{faq.question}</h3>
                <p className="mt-3 text-sm md:text-base leading-7 text-ink-muted">{faq.answer}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── 8. Call to Action (CTA) Card ── */}
      <section className="bg-white py-16 md:py-20">
        <Container>
          <div className="rounded-[40px] primesec-navy-surface p-8 md:p-16 text-white relative overflow-hidden">
            {/* Grid graphic */}
            <div className="absolute inset-0 pointer-events-none" />

            <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-primary-600 text-xs font-semibold uppercase tracking-wider mb-6">
                  <ClipboardCheck className="h-4 w-4" /> Ücretsiz Danışmanlık
                </div>
                <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-none text-white">
                  Size Özel Güvenlik Planı Çıkaralım
                </h2>
                <p className="mt-4 max-w-2xl text-white/80 text-base md:text-lg">
                  Seçtiğiniz hizmet için en uygun ürünleri, doğru konumlandırma planını ve satış sonrası destek kapsamını uzman kadromuzla belirleyin.
                </p>
              </div>
              <div className="mt-4 w-full lg:mt-0 lg:shrink-0">
                <Link
                  href="/kendi-sistemini-tasarla"
                  className="inline-flex items-center justify-center rounded-2xl font-extrabold h-[58px] px-8 text-lg bg-white text-primary-600 transition-all duration-200 hover:bg-cyan-100 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] shrink-0"
                >
                  Kendi Sistemini Tasarla
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

function buildServiceCopy(page: ServicePage, kind: "service" | "location" | "corporate") {
  const areaText = kind === "location" ? `${page.title.split(" ")[0]} bölgesinde` : "ev, iş yeri ve kurumsal alanlarda";
  const useCases = page.useCases.map(item => typeof item === "string" ? item : (item?.title || "")).join(", ");
  const benefits = page.benefits.map(b => typeof b === "string" ? b : (b as any)?.title || "").join(", ").toLowerCase();

  return {
    overview: [
      `${page.title}, yalnızca birkaç cihazın kurulmasından ibaret değildir. Doğru sonuç için alanın fiziksel yapısı, giriş çıkış noktaları, kullanıcı alışkanlıkları, internet veya network altyapısı ve bakım beklentisi birlikte değerlendirilmelidir. PrimeSec Teknoloji bu süreci keşif, projelendirme, kurulum ve satış sonrası destek başlıklarıyla ele alır.`,
      `${areaText} ${page.title.toLowerCase()} ihtiyacı olan kullanıcılar çoğu zaman hızlı kurulum ister; ancak hızlı kurulumun yanında doğru ürün seçimi ve doğru konumlandırma da kritik önemdedir. Yanlış seçilen kamera açısı, eksik sensör planı, zayıf network altyapısı veya kullanıcının anlamadığı karmaşık sistemler uzun vadede güvenlik açığı oluşturabilir.`,
      `Bu hizmet kapsamında ${useCases} gibi kullanım senaryoları için ayrı ayrı değerlendirme yapılır. Amaç, ihtiyacın üzerinde gereksiz maliyet oluşturmak değil; riskleri kapatan, kolay kullanılan ve ileride büyütülebilen bir güvenlik sistemi kurmaktır.`,
    ],
    deepDive: [
      {
        title: "Hizmet kapsamı nasıl belirlenir?",
        text: `Kapsam belirlenirken öncelikle korunacak alan, risk seviyesi ve günlük kullanım ritmi incelenir. ${page.title} için ${benefits} gibi avantajların gerçekten çalışması, keşif sırasında toplanan verilerin doğru yorumlanmasına bağlıdır. PrimeSec ekibi bu aşamada cihaz sayısını, bağlantı şeklini, kullanıcı yetkilerini ve servis ihtiyaçlarını netleştirir.`,
      },
      {
        title: "Kurulum sonrası kullanım deneyimi",
        text: `İyi bir güvenlik sistemi yalnızca kurulduğu gün değil, her gün kolay kullanılmalıdır. Bu nedenle mobil uygulama ayarları, bildirim tercihleri, kayıt erişimi, kullanıcı rolleri ve temel bakım noktaları teslim sırasında anlatılır. Böylece sistem teknik olarak güçlü olduğu kadar kullanıcı açısından da anlaşılır kalır.`,
      },
      {
        title: "Neden PrimeSec yaklaşımı?",
        text: `PrimeSec Teknoloji ürünleri tek tek satmak yerine, birbirini tamamlayan bir çözüm mimarisi kurmaya odaklanır. Alarm, kamera, akıllı ev, yangın ihbar, PDKS, kapı geçiş ve network çözümleri gerektiğinde aynı plan içinde değerlendirilir. Bu yaklaşım hem maliyet kontrolü sağlar hem de sistemin ileride genişletilmesini kolaylaştırır.`,
      },
    ],
  };
}
