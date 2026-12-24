import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/layout/Logo";
import { slugify } from "@/lib/slug";
import { activeCatalogBrands } from "@/lib/db";
import { locations } from "@/data/locations";
import { bayifiProfileUrl } from "@/data/site";
import { getSiteSettings, type SiteSettings } from "@/lib/db";

export async function Footer() {
  const [settings,brands] = await Promise.all([getSiteSettings(), activeCatalogBrands().catch(()=>[])]);
  const footerServices = [
    { label: "CCTV Kamera", href: "/kamera-sistemleri/cctv-kamera" },
    { label: "Hırsız Alarm", href: "/alarm-sistemleri" },
    { label: "Yangın İhbar", href: "/yangin-ihbar-sistemleri" },
    { label: "Araç Takip", href: "/arac-takip-sistemleri" },
    { label: "Araç Kamerası", href: "/arac-kamerasi" },
    { label: "Personel Takip PDKS", href: "/personel-takip-pdks" },
    { label: "Kapı Geçiş Sistemleri", href: "/kapi-gecis-sistemleri" },
    { label: "IP Diafon Sistemleri", href: "/ip-diafon-sistemleri" },
    { label: "Restoran POS Yazılımı", href: "/restoran-pos-yazilimi" },
    { label: "Network Çözümleri", href: "/network-cozumleri" }
  ];

  return (
    <footer className="primesec-navy-bg text-white">
      <Container className="py-10 md:py-16 lg:pt-24">
        {/* 
          Layout:
          - Mobile  (< 640px):  single column
          - Tablet  (640-1279): 2 columns
          - Desktop (1280px+):  logo col + 4 link columns (5-col grid)
        */}
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-5">
          {/* Brand column — spans full width on mobile/tablet */}
          <div className="sm:col-span-2 xl:col-span-1 xl:pr-4">
            <Logo dark={true} isHeader={true} />
            <p className="mt-4 text-sm leading-6 text-[#b8c7dd] md:mt-5 md:leading-7">
              {settings.description}
            </p>
            <FooterContact settings={settings} />
            <a
              id="bayifi-profile-link"
              href={bayifiProfileUrl}
              target="_blank"
              rel="noopener sponsored"
              title="Primesec Teknoloji — Bayifi firma profili"
              className="mt-4 inline-flex min-h-11 max-w-full items-center rounded-lg border border-[#0A3A34] bg-white px-3 py-1.5 font-[Arial,sans-serif] text-[13px] font-semibold leading-[1.3] text-[#0A3A34] hover:bg-[#eaf5f2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Bayifi&apos;de listelenen firma
            </a>
          </div>

          {/* Link columns — 4-up on sm/desktop */}
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:col-span-2 sm:grid-cols-4 xl:col-span-4 xl:grid-cols-4">
            <FooterColumn
              title="Hizmetler"
              links={footerServices}
            />
            <FooterColumn
              title="Markalar"
              links={brands.slice(0, 10).map((brand) => ({ label: brand, href: `/urunler?marka=${slugify(brand)}` }))}
            />
            <FooterColumn
              title="Hizmet Bölgeleri"
              links={locations.slice(0, 8).map((location) => ({ label: location.title, href: `/${location.slug}` }))}
            />
            <FooterColumn
              title="Diğer Bölgeler"
              links={locations.slice(8, 16).map((location) => ({ label: location.title, href: `/${location.slug}` }))}
            />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-5 text-sm text-[#b8c7dd] md:mt-12 md:flex-row md:items-center md:justify-between md:gap-4 md:pt-7">
          <p>© 2026 {settings.name}. Tüm hakları saklıdır.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/hakkimizda" className="hover:text-primary-300">Hakkımızda</Link>
            <Link href="/sikca-sorulan-sorular" className="hover:text-primary-300">Sıkça Sorulan Sorular</Link>
            <Link href="/kvkk" className="hover:text-primary-300">KVKK</Link>
            <Link href="/gizlilik-politikasi" className="hover:text-primary-300">Gizlilik Politikası</Link>
            <Link href="/cerez-politikasi" className="hover:text-primary-300">Çerez Politikası</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

function FooterContact({ settings }: { settings: SiteSettings }) {
  return (
    <div className="mt-4 grid gap-2 text-sm text-[#b8c7dd] sm:grid-cols-2 md:mt-5 md:grid-cols-1 md:gap-3">
      <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="flex gap-2"><Phone className="h-4 w-4 text-primary-300" /> {settings.phone}</a>
      <a href={`mailto:${settings.email}`} className="flex gap-2"><Mail className="h-4 w-4 text-primary-300" /> {settings.email}</a>
      <p className="flex gap-2 sm:col-span-2 md:col-span-1"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-300" /> {settings.address}</p>
    </div>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold md:mb-4 md:text-base">
        <ShieldCheck className="h-4 w-4 text-primary-300" /> {title}
      </h3>
      <ul className="space-y-2 text-sm leading-5 text-[#b8c7dd] md:space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="hover:text-primary-300">{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
