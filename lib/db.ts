import { unstable_cache } from "next/cache";
import { catalogBrands } from "./slug";
import { readPages } from "./read-pages";
import { excerpt, readingTime, searchTitle } from "@/lib/content-assistant";
import { editorialSummary } from "@/data/search-summaries";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { hasSupabasePublicEnv, requireSupabasePublicEnv } from "@/lib/supabase/env";
import { products as staticProducts, productCategories, type Product } from "@/data/products";
import { services as staticServices, type ServicePage } from "@/data/services";
import { blogPosts as staticBlogPosts } from "@/data/blog";
import { locations as staticLocations } from "@/data/locations";
import {
  corporatePages as staticCorporatePages,
  type CorporatePage,
} from "@/data/corporate";
import { mainNavigation as staticMainNavigation } from "@/data/navigation";
import { siteConfig } from "@/data/site";
import { resolveLegacyPath } from "@/lib/seo";

export type SiteSettings = typeof siteConfig & {
  gaId?: string;
  googleAdsId?: string;
  gscVerification?: string;
  gtagScript?: string;
  representatives?: { name: string; role: string; phone: string; whatsapp: string }[];
  popupActive?: boolean;
  popupTitle?: string;
  popupContent?: string;
  popupImageUrl?: string;
  popupButtonLabel?: string;
  popupButtonUrl?: string;
  popupCooldown?: number;
};

export type NavigationItem = {
  label: string;
  href: string;
  menuKey?: string;
};

// Singleton Supabase Client to reuse connection and reduce handshake latency
let supabaseInstance: ReturnType<typeof createClient> | null = null;

function getSupabase(): ReturnType<typeof createClient> | null {
  if (supabaseInstance) return supabaseInstance;
  if (!hasSupabasePublicEnv()) return null;
  try {
    const env = requireSupabasePublicEnv();
    supabaseInstance = createClient(env.url, env.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    return supabaseInstance;
  } catch (err) {
    console.error("[Supabase] Missing env variables — falling back to static data:", err);
    return null;
  }
}

function settingValue(value: unknown) {
  if (typeof value === "object" && value && "value" in value) {
    const nested = (value as { value?: unknown }).value;
    return typeof nested === "string" ? nested : undefined;
  }
  return typeof value === "string" ? value : undefined;
}

export const getSiteSettings = cache(
  async function getSiteSettings(): Promise<SiteSettings> {
    try {
      const supabase = getSupabase();
      if (!supabase) return siteConfig;
      const { data, error } = await supabase
        .from("site_settings")
        .select("key, value");
      if (error || !data) return siteConfig;

      const settings = new Map(
        (data as any[]).map((row) => [String(row.key), row.value]),
      );
      return {
        ...siteConfig,
        name: settingValue(settings.get("site.name")) ?? siteConfig.name,
        legalName:
          settingValue(settings.get("site.legalName")) ?? siteConfig.legalName,
        siteUrl: settingValue(settings.get("site.url")) ?? siteConfig.siteUrl,
        description:
          settingValue(settings.get("site.description")) ??
          siteConfig.description,
        phone: settingValue(settings.get("contact.phone")) ?? siteConfig.phone,
        whatsapp:
          settingValue(settings.get("contact.whatsapp")) ?? siteConfig.whatsapp,
        email: settingValue(settings.get("contact.email")) ?? siteConfig.email,
        address:
          settingValue(settings.get("contact.address")) ?? siteConfig.address,
        city: settingValue(settings.get("contact.city")) ?? siteConfig.city,
        gaId: settingValue(settings.get("seo.ga_id")),
        googleAdsId: settingValue(settings.get("seo.google_ads_id")),
        gscVerification: settingValue(settings.get("seo.gsc_verification")),
        gtagScript: settingValue(settings.get("seo.gtag_script")),
        representatives: [
          {
            name: settingValue(settings.get("contact.rep1.name")) || "Kenan FINDIK",
            role: "Satış & Projelendirme",
            phone: settingValue(settings.get("contact.rep1.phone")) || "+90 531 508 90 28",
            whatsapp: settingValue(settings.get("contact.rep1.whatsapp")) || "905315089028",
          },
          {
            name: settingValue(settings.get("contact.rep2.name")) || "Ömer TEMEL",
            role: "Teknik Destek & Kurulum",
            phone: settingValue(settings.get("contact.rep2.phone")) || "+90 551 954 26 05",
            whatsapp: settingValue(settings.get("contact.rep2.whatsapp")) || "905519542605",
          }
        ],
        popupActive: settingValue(settings.get("popup.active")) === "true",
        popupTitle: settingValue(settings.get("popup.title")) || "",
        popupContent: settingValue(settings.get("popup.content")) || "",
        popupImageUrl: settingValue(settings.get("popup.image_url")) || "",
        popupButtonLabel: settingValue(settings.get("popup.button_label")) || "",
        popupButtonUrl: settingValue(settings.get("popup.button_url")) || "",
        popupCooldown: Number(settingValue(settings.get("popup.cooldown")) || "10"),
      };
    } catch (err) {
      console.error("Error in getSiteSettings:", err);
      return siteConfig;
    }
  },
);

export const getMenuItems = cache(async function getMenuItems(
  menuKey: string,
): Promise<NavigationItem[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return menuKey === "header" ? staticMainNavigation : [];
    const { data, error } = await supabase
      .from("menu_items")
      .select("label, url, menu_key, mega_menu_key")
      .eq("menu_key", menuKey)
      .eq("is_active", true)
      .is("parent_id", null)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return menuKey === "header" ? staticMainNavigation : [];
    }

    // Fetch mega menu sections to dynamically map their titles as labels if matched
    const { data: sectionsData } = await supabase
      .from("mega_menu_sections")
      .select("menu_key, title")
      .eq("is_active", true);

    const sectionTitleMap = new Map<string, string>();
    if (sectionsData) {
      (sectionsData as any[]).forEach((s) => {
        if (s.title) {
          sectionTitleMap.set(s.menu_key, s.title);
        }
      });
    }

    const items = (data as any[]).filter((item) =>
      String(item.url).replace(/\/$/, "") !== "/blog" &&
      String(item.label).toLocaleLowerCase("tr-TR") !== "blog"
    ).map((item) => {
      const dynamicLabel = item.mega_menu_key ? sectionTitleMap.get(item.mega_menu_key) : undefined;
      return {
        label: dynamicLabel || item.label,
        href: typeof item.url === "string" ? resolveLegacyPath(item.url) : item.url,
        menuKey: item.mega_menu_key || undefined,
      };
    });

    if (menuKey === "header" && !items.some((item) => item.href === "/referanslarimiz")) {
      const contactIndex = items.findIndex((item) => item.href === "/iletisim");
      items.splice(contactIndex >= 0 ? contactIndex : items.length, 0, {
        label: "Referanslarımız",
        href: "/referanslarimiz",
        menuKey: undefined,
      });
    }
    return items;
  } catch (err) {
    console.error("Error in getMenuItems:", err);
    return menuKey === "header" ? staticMainNavigation : [];
  }
});

export const getCorporatePages = cache(
  async function getCorporatePages(): Promise<any[]> {
    try {
      const supabase = getSupabase();
      if (!supabase) return staticCorporatePages;
      const { data: dbPages, error } = await supabase
        .from("pages")
        .select("*")
        .eq("status", "published")
        .order("updated_at", { ascending: false });

      if (error || !dbPages || dbPages.length === 0) {
        return staticCorporatePages;
      }

      return (dbPages as any[]).map((page) => {
        const body = page.content
          ? String(page.content)
              .split("\n\n")
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
          : [];

        return {
          id: page.id,
          slug: page.slug,
          title: page.h1 || page.title,
          metaTitle: page.meta_title || `${page.title} | PrimeSec Teknoloji`,
          description: page.meta_description || page.excerpt || "",
          body: body.length > 0 ? body : [page.excerpt || ""].filter(Boolean),
          cta:
            page.cta_label ||
            page.excerpt ||
            "PrimeSec ekibiyle ihtiyacınızı netleştirelim.",
          robotsIndex: page.robots_index ?? "index",
          robotsFollow: page.robots_follow ?? "follow",
          canonicalUrl: page.canonical_url,
          ogTitle: page.og_title,
          ogDescription: page.og_description,
          twitterTitle: page.twitter_title,
          twitterDescription: page.twitter_description,
          twitterImage: page.twitter_image_url,
          schemaType: page.schema_type ?? "WebPage",
          jsonLd: page.json_ld ?? {},
          sitemapInclude: page.sitemap_include ?? true,
          redirectTo: page.redirect_to,
        };
      });
    } catch (err) {
      console.error("Error in getCorporatePages:", err);
      return staticCorporatePages;
    }
  },
);

export type SiteContentBlock = {
  sectionKey: string;
  title?: string;
  subtitle?: string;
  body?: string;
  primaryButtonLabel?: string;
  primaryButtonUrl?: string;
  secondaryButtonLabel?: string;
  secondaryButtonUrl?: string;
  imageUrl?: string;
  imageAlt?: string;
  items?: unknown[];
};

export type ReferenceCompany = {
  id: string;
  companyName: string;
  logoUrl: string;
};

export const getReferences = cache(async function getReferences(): Promise<ReferenceCompany[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("references")
      .select("id, company_name, logo_url")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return (data as any[]).map((item) => ({
      id: String(item.id),
      companyName: String(item.company_name),
      logoUrl: String(item.logo_url),
    }));
  } catch {
    return [];
  }
});

export const getSiteContentBlock = cache(async function getSiteContentBlock(
  sectionKey: string,
): Promise<SiteContentBlock | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("site_content")
      .select("*")
      .eq("section_key", sectionKey)
      .eq("status", "active")
      .maybeSingle();

    if (error || !data) return null;

    const dataBlock = data as any;
    return {
      sectionKey: dataBlock.section_key,
      title: dataBlock.title ?? undefined,
      subtitle: dataBlock.subtitle ?? undefined,
      body: dataBlock.body ?? undefined,
      primaryButtonLabel: dataBlock.primary_button_label ?? undefined,
      primaryButtonUrl: dataBlock.primary_button_url ?? undefined,
      secondaryButtonLabel: dataBlock.secondary_button_label ?? undefined,
      secondaryButtonUrl: dataBlock.secondary_button_url ?? undefined,
      imageUrl: dataBlock.image_url ?? undefined,
      imageAlt: dataBlock.image_alt ?? undefined,
      items: Array.isArray(dataBlock.items) ? dataBlock.items : undefined,
    };
  } catch (err) {
    console.error("Error in getSiteContentBlock:", err);
    return null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────────────────────────────────────────

/** Tek ürün kategori kaynağı: yönetim panelindeki aktif ürün kategorileri. */
export const getActiveProductCategoryNames = cache(async function getActiveProductCategoryNames(): Promise<string[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return productCategories;

    const { data, error } = await supabase
      .from("categories")
      .select("name")
      .eq("type", "product")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data) return productCategories;
    return data
      .map((category: any) => String(category.name || "").trim())
      .filter(Boolean);
  } catch (err) {
    console.error("Error in getActiveProductCategoryNames:", err);
    return productCategories;
  }
});

export const getProducts = cache(async function getProducts(): Promise<any[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return staticProducts;

    const dbProducts = await readPages((from,to)=>supabase.from("products")
      .select("*, categories(name), brands(name)").eq("is_active",true)
      .order("sort_order").order("id").range(from,to));

    if (dbProducts.length === 0) {
      return [];
    }

    return (dbProducts as any[]).map((p) => {
      const categoryName = p.categories?.name || "Güvenlik Sistemleri";
      const brandName = p.brands?.name || "PrimeSec";

      return {
        id: p.id,
        slug: p.slug,
        name: p.title,
        code: p.sku || "",
        garantiAy: Number(p.warranty_months || 0),
        sideAttributes: Array.isArray(p.side_attributes) ? p.side_attributes : [],
        technicalAttributes: Array.isArray(p.technical_attributes) ? p.technical_attributes : [],
        category: categoryName,
        brand: brandName,
        usage: Array.isArray(p.usage_areas) ? p.usage_areas : [],
        description: p.short_description || "",
        longDescription: p.long_description || "",
        image: p.image_url || "/images/alarm-sistemi.svg",
        tags: Array.isArray(p.tags) ? p.tags : [],
        features: Array.isArray(p.features)
          ? p.features.map((f: any) =>
              typeof f === "string"
                ? { title: f, description: "", active: true }
                : {
                    title: String(f?.title ?? ""),
                    description: String(f?.description ?? ""),
                    active: f?.active !== false,
                  },
            )
          : [],
        showFeatures: p.show_features !== false,
        specs: Array.isArray(p.installation_steps)
          ? p.installation_steps.map((f: any) =>
              typeof f === "string"
                ? { title: f, description: "", active: true }
                : {
                    title: String(f?.title ?? ""),
                    description: String(f?.description ?? ""),
                    active: f?.active !== false,
                  },
            )
          : [],
        specsTitle: p.specs_title || undefined,
        specsDescription: p.specs_description || undefined,
        showSpecs: p.show_specs !== false,
        benefits: Array.isArray(p.benefits)
          ? p.benefits.map((f: any) =>
              typeof f === "string"
                ? { title: f, description: "", active: true }
                : {
                    title: String(f?.title ?? ""),
                    description: String(f?.description ?? ""),
                    active: f?.active !== false,
                  },
            )
          : [],
        benefitsTitle: p.benefits_title || undefined,
        benefitsDescription: p.benefits_description || undefined,
        showBenefits: p.show_benefits !== false,
        faqs: Array.isArray(p.faqs) ? p.faqs : [],
        gallery: Array.isArray(p.gallery)
          ? p.gallery
              .map((g: any) =>
                typeof g === "object" && g ? String(g.url ?? "") : String(g),
              )
              .filter(Boolean)
          : [],

        // SEO & Admin Extras
        metaTitle: p.meta_title,
        metaDescription: p.meta_description,
        robotsIndex: p.robots_index ?? "index",
        robotsFollow: p.robots_follow ?? "follow",
        canonicalUrl: p.canonical_url,
        ogTitle: p.og_title,
        ogDescription: p.og_description,
        twitterTitle: p.twitter_title,
        twitterDescription: p.twitter_description,
        twitterImage: p.twitter_image_url,
        schemaType: p.schema_type ?? "Product",
        jsonLd: p.json_ld ?? {},
        sitemapInclude: p.sitemap_include ?? true,
        redirectTo: p.redirect_to,
        relatedProductIds: p.related_product_ids || [],
      };
    });
  } catch (err) {
    console.error("Error in getProducts:", err);
    return [];
  }
});

export const getProductBySlug = cache(async function getProductBySlug(
  slug: string,
): Promise<any | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return staticProducts.find((item) => item.slug === slug) || null;
    const { data: p, error } = await supabase
      .from("products")
      .select("*, categories(name), brands(name)")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !p) {
      return null;
    }

    const pData = p as any;
    const categoryName = pData.categories?.name || "Güvenlik Sistemleri";
    const brandName = pData.brands?.name || "PrimeSec";

    return {
      id: pData.id,
      slug: pData.slug,
      name: pData.title,
      imageAlt: pData.image_alt || pData.title,
      code: pData.sku || "",
      garantiAy: Number(pData.warranty_months || 0),
      sideAttributes: Array.isArray(pData.side_attributes) ? pData.side_attributes : [],
      technicalAttributes: Array.isArray(pData.technical_attributes) ? pData.technical_attributes : [],
      category: categoryName,
      brand: brandName,
      usage: Array.isArray(pData.usage_areas) ? pData.usage_areas : [],
      description: pData.short_description || "",
      longDescription: pData.long_description || "",
      image: pData.image_url || "/images/alarm-sistemi.svg",
      tags: Array.isArray(pData.tags) ? pData.tags : [],
      features: Array.isArray(pData.features)
        ? pData.features.map((f: any) =>
            typeof f === "string"
              ? { title: f, description: "", active: true }
              : {
                  title: String(f?.title ?? ""),
                  description: String(f?.description ?? ""),
                  active: f?.active !== false,
                },
          )
        : [],
      showFeatures: pData.show_features !== false,
      specs: Array.isArray(pData.installation_steps)
        ? pData.installation_steps.map((f: any) =>
            typeof f === "string"
              ? { title: f, description: "", active: true }
              : {
                  title: String(f?.title ?? ""),
                  description: String(f?.description ?? ""),
                  active: f?.active !== false,
                },
          )
        : [],
      specsTitle: pData.specs_title || undefined,
      specsDescription: pData.specs_description || undefined,
      showSpecs: pData.show_specs !== false,
      benefits: Array.isArray(pData.benefits)
        ? pData.benefits.map((f: any) =>
            typeof f === "string"
              ? { title: f, description: "", active: true }
              : {
                  title: String(f?.title ?? ""),
                  description: String(f?.description ?? ""),
                  active: f?.active !== false,
                },
          )
        : [],
      benefitsTitle: pData.benefits_title || undefined,
      benefitsDescription: pData.benefits_description || undefined,
      showBenefits: pData.show_benefits !== false,
      faqs: Array.isArray(pData.faqs) ? pData.faqs : [],
      gallery: Array.isArray(pData.gallery)
        ? pData.gallery
            .map((g: any) =>
              typeof g === "object" && g ? String(g.url ?? "") : String(g),
            )
            .filter(Boolean)
        : [],

      // SEO & Admin Extras
      metaTitle: pData.meta_title,
      metaDescription: pData.meta_description,
      robotsIndex: pData.robots_index ?? "index",
      robotsFollow: pData.robots_follow ?? "follow",
      canonicalUrl: pData.canonical_url,
      ogTitle: pData.og_title,
      ogDescription: pData.og_description,
      twitterTitle: pData.twitter_title,
      twitterDescription: pData.twitter_description,
      twitterImage: pData.twitter_image_url,
      schemaType: pData.schema_type ?? "Product",
      jsonLd: pData.json_ld ?? {},
      sitemapInclude: pData.sitemap_include ?? true,
      redirectTo: pData.redirect_to,
      relatedProductIds: pData.related_product_ids || [],
    };
  } catch (err) {
    console.error("Error in getProductBySlug:", err);
    return null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// SERVICES
// ─────────────────────────────────────────────────────────────────────────────

const improvedServiceImages: Record<string, string> = {
  "yangin-ihbar-sistemleri": "/images/service-fire.webp",
  "arac-takip-sistemleri": "/images/service-vehicle.webp",
  "personel-takip-pdks": "/images/service-biometric.webp",
  "network-cozumleri": "/images/service-network.webp",
  "ip-diafon-sistemleri": "/images/service-intercom.webp",
};

function serviceImage(slug: string, configuredImage?: string | null) {
  return improvedServiceImages[slug] || configuredImage || "/images/alarm-sistemi.svg";
}

export const getServices = cache(async function getServices(): Promise<any[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return staticServices;
    const { data: dbServices, error } = await supabase
      .from("services")
      .select("*, categories(name)")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    const merged = [...staticServices];
    if (dbServices && dbServices.length > 0) {
      const dbMapped = (dbServices as any[]).map((s) => {
        const categoryName = s.categories?.name || "Güvenlik Sistemleri";
        return {
          id: s.id,
          slug: s.slug,
          title: s.title,
          metaTitle: s.meta_title || `${s.title} | PrimeSec Teknoloji`,
          description:
            editorialSummary(s.meta_description || s.hero_description || s.intro_content || ""),
          heroImage: serviceImage(s.slug, s.image_url),
          category: categoryName,
          keywords: [s.title, "Güvenlik sistemleri", "PrimeSec Teknoloji"],
          benefits: Array.isArray(s.advantages) ? s.advantages : [],
          useCases: Array.isArray(s.usage_areas) ? s.usage_areas : [],
          process: Array.isArray(s.process_steps) ? s.process_steps : [],
          faqs: Array.isArray(s.faqs) ? s.faqs : [],
          heroTitle: s.hero_title || s.title,
          heroDescription: s.hero_description || "",
          introTitle: s.intro_title || "",
          introContent: s.intro_content || "",

          // SEO & Admin Extras
          robotsIndex: s.robots_index ?? "index",
          robotsFollow: s.robots_follow ?? "follow",
          canonicalUrl: s.canonical_url,
          ogTitle: s.og_title,
          ogDescription: s.og_description,
          twitterTitle: s.twitter_title,
          twitterDescription: s.twitter_description,
          twitterImage: s.twitter_image_url,
          schemaType: s.schema_type ?? "Service",
          jsonLd: s.json_ld ?? {},
          sitemapInclude: s.sitemap_include ?? true,
          redirectTo: s.redirect_to,
          relatedProductIds: s.related_product_ids || [],
          deepDive: Array.isArray(s.deep_dive) ? s.deep_dive : [],
        };
      });

      for (const dbItem of dbMapped) {
        const idx = merged.findIndex((m) => m.slug === dbItem.slug);
        if (idx !== -1) {
          merged[idx] = dbItem;
        } else {
          merged.push(dbItem);
        }
      }
    }
    return merged;
  } catch (err) {
    console.error("Error in getServices:", err);
    return staticServices;
  }
});

export const getServiceBySlug = cache(async function getServiceBySlug(
  slug: string,
): Promise<any | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return staticServices.find((item) => item.slug === slug) || null;
    const { data: s, error } = await supabase
      .from("services")
      .select("*, categories(name)")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !s) {
      return staticServices.find((item) => item.slug === slug) || null;
    }

    const sData = s as any;
    const categoryName = sData.categories?.name || "Güvenlik Sistemleri";
    return {
      id: sData.id,
      slug: sData.slug,
      title: sData.title,
      metaTitle: sData.meta_title || `${sData.title} | PrimeSec Teknoloji`,
      description:
        sData.meta_description ||
        sData.hero_description ||
        sData.intro_content ||
        "",
      heroImage: serviceImage(sData.slug, sData.image_url),
      category: categoryName,
      keywords: [sData.title, "Güvenlik sistemleri", "PrimeSec Teknoloji"],
      benefits: Array.isArray(sData.advantages) ? sData.advantages : [],
      useCases: Array.isArray(sData.usage_areas) ? sData.usage_areas : [],
      process: Array.isArray(sData.process_steps) ? sData.process_steps : [],
      faqs: Array.isArray(sData.faqs) ? sData.faqs : [],
      heroTitle: sData.hero_title || sData.title,
      heroDescription: sData.hero_description || "",
      introTitle: sData.intro_title || "",
      introContent: sData.intro_content || "",

      // SEO & Admin Extras
      robotsIndex: sData.robots_index ?? "index",
      robotsFollow: sData.robots_follow ?? "follow",
      canonicalUrl: sData.canonical_url,
      ogTitle: sData.og_title,
      ogDescription: sData.og_description,
      twitterTitle: sData.twitter_title,
      twitterDescription: sData.twitter_description,
      twitterImage: sData.twitter_image_url,
      schemaType: sData.schema_type ?? "Service",
      jsonLd: sData.json_ld ?? {},
      sitemapInclude: sData.sitemap_include ?? true,
      redirectTo: sData.redirect_to,
      relatedProductIds: sData.related_product_ids || [],
      deepDive: Array.isArray(sData.deep_dive) ? sData.deep_dive : [],
    };
  } catch (err) {
    console.error("Error in getServiceBySlug:", err);
    return staticServices.find((item) => item.slug === slug) || null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// BLOG POSTS
// ─────────────────────────────────────────────────────────────────────────────

// Only legacy guides that had no CMS entry when the lists were separated.
// Unpublishing a CMS post must not reveal an earlier draft with the same slug.
const legacyGuides = new Set([
  "kamera-sistemi-kurulum-maliyeti",
  "nvr-dvr-karsilastirma-mevcut-kameralar",
  "kablolu-kablosuz-alarm-maliyet-karsilastirmasi",
  "su-baskini-alarmi-ne-ise-yarar",
  "akilli-ev-sistemleri-ile-guvenlik-nasil-artirilir",
  "arac-takip-sistemi-isletmelere-ne-saglar",
  "kapi-gecis-sistemleri-nerelerde-kullanilir",
  "pdks-personel-takip-sistemi-nedir",
  "yangin-alarmi-neden-onemlidir",
  "is-yeri-alarm-sistemi-nasil-secilir",
  "kablosuz-alarm-sistemi-avantajlari",
  "dahua-kamera-sistemleri-hangi-alanlarda-kullanilir",
  "hikvision-kamera-sistemleri-nedir",
]);

function blogCover(url?: string | null) {
  const src = url?.trim();
  if (!src || src.startsWith("https://hikvisiontr.net/content/images/thumbs/0001832_")) {
    return "/images/primesec-hero-cctv-v2.webp";
  }
  return src;
}

export const getBlogPosts = cache(async function getBlogPosts(): Promise<
  any[]
> {
  try {
    const supabase = getSupabase();
    if (!supabase) return [];
    const { data: dbPosts, error } = await supabase
      .from("blog_posts")
      .select("id, slug, title, meta_description, excerpt, content, published_at, created_at, updated_at, reading_time, cover_image_url, robots_index, canonical_url, sitemap_include, redirect_to, categories(name)")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error || !dbPosts || dbPosts.length === 0) {
      return [];
    }

    const publishedPosts = (dbPosts as any[]).map((post) => {
      const categoryName = post.categories?.name || "Satın Alma Rehberleri";
      const dateStr = post.published_at
        ? new Date(post.published_at).toISOString().split("T")[0]
        : new Date(post.created_at).toISOString().split("T")[0];

      return {
        id: post.id,
        slug: post.slug,
        title: post.title,

        description: editorialSummary(post.meta_description || post.excerpt || excerpt(post.content || post.title)),
        category: categoryName,
        date: dateStr,
        updatedAt: post.updated_at
          ? new Date(post.updated_at).toISOString().split("T")[0]
          : dateStr,
        readTime: post.reading_time || readingTime(post.content || ""),

        image: blogCover(post.cover_image_url),
        robotsIndex: post.robots_index ?? "index",
        canonicalUrl: post.canonical_url,
        sitemapInclude: post.sitemap_include ?? true,
        redirectTo: post.redirect_to,
      };
    });
    return publishedPosts;
  } catch (err) {
    console.error("Error in getBlogPosts:", err);
    return [];
  }
});

export const getBlogPostBySlug = cache(async function getBlogPostBySlug(
  slug: string,
): Promise<any | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data: post, error } = await supabase
      .from("blog_posts")
      .select("*, categories(name)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) return null;
    if (!post) {
      // Keep existing guide links usable without listing them as editorial posts.
      if (!legacyGuides.has(slug)) return null;
      const guide = staticBlogPosts.find((item) => item.slug === slug && item.robotsIndex !== "noindex");
      return guide ? { ...guide, robotsIndex: "noindex" } : null;
    }

    const postData = post as any;
    const categoryName = postData.categories?.name || "Satın Alma Rehberleri";
    const dateStr = postData.published_at
      ? new Date(postData.published_at).toISOString().split("T")[0]
      : new Date(postData.created_at).toISOString().split("T")[0];

    const paragraphs = postData.content
      ? postData.content
          .split("\n\n")
          .map((p: string) => p.trim())
          .filter(Boolean)
      : [];

    return {
      id: postData.id,
      slug: postData.slug,
      title: postData.title,
      metaTitle: postData.meta_title || searchTitle(postData.title),
      description: editorialSummary(postData.meta_description || postData.excerpt || excerpt(postData.content || postData.title)),
      category: categoryName,
      date: dateStr,
      updatedAt: postData.updated_at
        ? new Date(postData.updated_at).toISOString().split("T")[0]
        : dateStr,
      readTime: postData.reading_time || readingTime(postData.content || ""),
      imageAlt: postData.cover_image_alt || postData.title,
      image: blogCover(postData.cover_image_url),
      body:
        paragraphs.length > 0
          ? paragraphs
          : ["Güvenlik sistemi hakkında detaylar."],
      faqs: Array.isArray(postData.faqs) ? postData.faqs : [],

      // SEO & Admin Extras
      robotsIndex: postData.robots_index ?? "index",
      robotsFollow: postData.robots_follow ?? "follow",
      canonicalUrl: postData.canonical_url,
      ogTitle: postData.og_title,
      ogDescription: postData.og_description,
      twitterTitle: postData.twitter_title,
      twitterDescription: postData.twitter_description,
      twitterImage: postData.twitter_image_url,
      schemaType: postData.schema_type ?? "Article",
      jsonLd: postData.json_ld ?? {},
      sitemapInclude: postData.sitemap_include ?? true,
      redirectTo: postData.redirect_to,
    };
  } catch (err) {
    console.error("Error in getBlogPostBySlug:", err);
    return null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE AREAS (LOCATIONS)
// ─────────────────────────────────────────────────────────────────────────────

export const getServiceAreas = cache(async function getServiceAreas(): Promise<
  any[]
> {
  try {
    const supabase = getSupabase();
    if (!supabase) return staticLocations;
    const { data: dbAreas, error } = await supabase
      .from("service_areas")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    const merged = [...staticLocations];
    if (dbAreas && dbAreas.length > 0) {
      const dbMapped = (dbAreas as any[]).map((area) => {
        const city = area.city;
        const title = area.title;
        return {
          id: area.id,
          slug: area.slug,
          title: title,
          metaTitle: area.meta_title || `${title} | PrimeSec Teknoloji`,
          description: (area.meta_description || area.description || "").length < 45
            ? staticLocations.find(item => item.slug === area.slug)?.description || area.meta_description || area.description || title
            : area.meta_description || area.description,
          heroImage: area.image_url || (area.slug.includes("kamera")
            ? "/images/kamera-sistemi.svg"
            : "/images/local-security.svg"),
          category: area.slug.includes("kamera")
            ? "Kamera Sistemleri"
            : (area.slug.includes("alarm") ? "Alarm Sistemleri" : "Güvenlik Sistemleri"),
          keywords: [title, `${city} güvenlik sistemleri`, "PrimeSec Teknoloji"],
          benefits: [
            `${city} ve çevresine hızlı keşif planı`,
            "Ev ve iş yeri için ayrı risk analizi",
            "Alarm, kamera ve akıllı sistem entegrasyonu",
            "Kurulum sonrası teknik destek",
          ],
          useCases: [
            `${city} konut projeleri`,
            `${city} mağaza ve ofisleri`,
            "Depo, üretim ve ortak alanlar",
          ],
          process: [
            "Bölge ihtiyacının analizi",
            "Ürün ve kamera/sensör planı",
            "Kurulum ve mobil ayarlar",
            "Bakım ve destek",
          ],
          faqs:
            Array.isArray(area.faqs) && area.faqs.length > 0
              ? area.faqs
              : [
                  {
                    question: `${city} için keşif süreci nasıl ilerler?`,
                    answer:
                      "İhtiyaç bilgilerinizi aldıktan sonra uygun gün ve saat için keşif planı oluştururuz.",
                  },
                  {
                    question: "Yerel servis desteği var mı?",
                    answer:
                      "PrimeSec Teknoloji yakın hizmet ağında kurulum ve satış sonrası destek sağlar.",
                  },
                ],
          robotsIndex: area.robots_index ?? "index",
          robotsFollow: area.robots_follow ?? "follow",
          canonicalUrl: area.canonical_url,
          ogTitle: area.og_title,
          ogDescription: area.og_description,
          twitterTitle: area.twitter_title,
          twitterDescription: area.twitter_description,
          twitterImage: area.twitter_image_url,
          schemaType: area.schema_type ?? "LocalBusiness",
          jsonLd: area.json_ld ?? {},
          sitemapInclude: area.sitemap_include ?? true,
          redirectTo: area.redirect_to,
        };
      });

      for (const dbItem of dbMapped) {
        const idx = merged.findIndex((m) => m.slug === dbItem.slug);
        if (idx !== -1) {
          merged[idx] = dbItem;
        } else {
          merged.push(dbItem);
        }
      }
    }
    return merged;
  } catch (err) {
    console.error("Error in getServiceAreas:", err);
    return staticLocations;
  }
});

export const getServiceAreaBySlug = cache(async function getServiceAreaBySlug(
  slug: string,
): Promise<any | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return staticLocations.find((item) => item.slug === slug) || null;
    const { data: area, error } = await supabase
      .from("service_areas")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !area) {
      return staticLocations.find((item) => item.slug === slug) || null;
    }

    const areaData = area as any;
    const city = areaData.city;
    const title = areaData.title;

    return {
      id: areaData.id,
      slug: areaData.slug,
      title: title,
      metaTitle: areaData.meta_title || `${title} | PrimeSec Teknoloji`,
      description: areaData.meta_description || areaData.description || "",
      heroImage: areaData.slug.includes("kamera")
        ? "/images/kamera-sistemi.svg"
        : "/images/local-security.svg",
      category: areaData.slug.includes("kamera")
        ? "Kamera Sistemleri"
        : "Alarm Sistemleri",
      keywords: [title, `${city} güvenlik sistemleri`, "PrimeSec Teknoloji"],
      benefits: [
        `${city} ve çevresine hızlı keşif planı`,
        "Ev ve iş yeri için ayrı risk analizi",
        "Alarm, kamera ve akıllı sistem entegrasyonu",
        "Kurulum sonrası teknik destek",
      ],
      useCases: [
        `${city} konut projeleri`,
        `${city} mağaza ve ofisleri`,
        "Depo, üretim ve ortak alanlar",
      ],
      process: [
        "Bölge ihtiyacının analizi",
        "Ürün ve kamera/sensör planı",
        "Kurulum ve mobil ayarlar",
        "Bakım ve destek",
      ],
      faqs:
        Array.isArray(areaData.faqs) && areaData.faqs.length > 0
          ? areaData.faqs
          : [
              {
                question: `${city} için keşif süreci nasıl ilerler?`,
                answer:
                  "İhtiyaç bilgilerinizi aldıktan sonra uygun gün ve saat için keşif planı oluştururuz.",
              },
              {
                question: "Yerel servis desteği var mı?",
                answer:
                  "PrimeSec Teknoloji yakın hizmet ağında kurulum ve satış sonrası destek sağlar.",
              },
            ],

      // SEO & Admin Extras
      robotsIndex: areaData.robots_index ?? "index",
      robotsFollow: areaData.robots_follow ?? "follow",
      canonicalUrl: areaData.canonical_url,
      ogTitle: areaData.og_title,
      ogDescription: areaData.og_description,
      twitterTitle: areaData.twitter_title,
      twitterDescription: areaData.twitter_description,
      twitterImage: areaData.twitter_image_url,
      schemaType: areaData.schema_type ?? "LocalBusiness",
      jsonLd: areaData.json_ld ?? {},
      sitemapInclude: areaData.sitemap_include ?? true,
      redirectTo: areaData.redirect_to,
    };
  } catch (err) {
    console.error("Error in getServiceAreaBySlug:", err);
    return staticLocations.find((item) => item.slug === slug) || null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM BUILDER OPTIONS
// ─────────────────────────────────────────────────────────────────────────────

export const getBuilderOptions = cache(async function getBuilderOptions() {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("builder_options")
      .select("*")
      .eq("is_active", true)
      .order("step_number", { ascending: true })
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return null;
    }
    return data;
  } catch (err) {
    console.error("Error in getBuilderOptions:", err);
    return null;
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// BRANDS
// ─────────────────────────────────────────────────────────────────────────────

export type Brand = {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  isFeatured: boolean;
};

export const getBrands = cache(async function getBrands(): Promise<Brand[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("brands")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data || data.length === 0) {
      return [];
    }

    return (data as any[]).map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      logoUrl: b.logo_url || undefined,
      isFeatured: b.is_featured || false,
    }));
  } catch (err) {
    console.error("Error in getBrands:", err);
    return [];
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// OKSID XML ÜRÜNLERİ
// ─────────────────────────────────────────────────────────────────────────────

/** Oksid ürün kaydının ön yüze aktarılan tipi */
export type OksidProduct = {
  id: string;
  slug: string;
  name: string;
  code: string;
  category: string;
  categoryAlt: string;
  brand: string;
  stokAdet: number;
  garantiAy: number;
  desi: number;
  kdv: number;
  barkod: string | null;
  /** Oksid kaynak URL'leri — Res1..Res15 */
  resimler: string[];
  /** Özellik adı → değer eşleşmeleri — Oz1/OzDeg1..Oz30/OzDeg30 */
  ozellikler: Record<string, string>;
  isActive: boolean;
  // Mevcut Product shape ile uyumluluk için alias'lar
  image: string;
  gallery: string[];
  description: string;
  longDescription: string;
  tags: string[];
  features: { title: string; description: string; active: boolean }[];
  showFeatures: boolean;
  specs: { title: string; description: string; active: boolean }[];
  specsTitle?: string;
  specsDescription?: string;
  showSpecs: boolean;
  benefits: { title: string; description: string; active: boolean }[];
  benefitsTitle?: string;
  benefitsDescription?: string;
  showBenefits: boolean;
  faqs: { question: string; answer: string }[];
  usage: string[];
  sideAttributes: { title: string; description: string; active: boolean }[];
  technicalAttributes: { title: string; description: string; active: boolean }[];
  // SEO
  metaTitle?: string;
  metaDescription?: string;
};

export function normalizeOksidRow(row: any): OksidProduct {
  const resimler: string[] = Array.isArray(row.resimler) ? row.resimler : [];
  const customAttributes = Array.isArray(row.custom_attributes)
    ? row.custom_attributes
        .filter((item: any) => item?.active !== false && item?.title)
        .map((item: any) => ({
          title: String(item.title),
          description: String(item.description || ""),
          active: true,
        }))
    : [];
  const xmlAttributes: Record<string, string> =
    row.ozellikler && typeof row.ozellikler === "object" ? row.ozellikler : {};
  const ozellikler: Record<string, string> = customAttributes.length > 0
    ? Object.fromEntries(customAttributes.map((item: any) => [item.title, item.description]))
    : xmlAttributes;

  // Özellikler dizisini teknik specs'e dönüştür
  const specs = customAttributes.length > 0
    ? customAttributes
    : Object.entries(ozellikler).map(([title, description]) => ({
        title,
        description: String(description),
        active: true,
      }));
  const normalizeAttributeList = (value: unknown) => Array.isArray(value)
    ? value
        .filter((item: any) => item?.active !== false && item?.title)
        .map((item: any) => ({
          title: String(item.title),
          description: String(item.description || ""),
          active: true,
        }))
    : [];
  const sideAttributes = normalizeAttributeList(row.side_attributes);
  const technicalAttributes = normalizeAttributeList(row.technical_attributes);

  const image = resimler[0] || "/images/alarm-sistemi.svg";
  const gallery = resimler.slice(1);

  const garantiLabel =
    row.garanti_ay > 0 ? `${row.garanti_ay} Ay` : "Belirtilmemiş";

  return {
    id: row.id,
    slug: row.slug,
    name: row.urun_adi || row.stok_kodu || "",
    code: row.stok_kodu || "",
    category: row.kategori_ana || "",
    categoryAlt: row.kategori_alt || "",
    brand: row.marka || "",
    stokAdet: row.stok_adet ?? 0,
    garantiAy: row.garanti_ay ?? 0,
    desi: row.desi ?? 0,
    kdv: row.kdv ?? 18,
    barkod: row.barkod || null,
    resimler,
    ozellikler,
    isActive: row.is_active ?? true,
    // Uyumluluk alias'ları
    image,
    gallery,
    description: row.short_description || "",
    longDescription: row.long_description || "",
    tags: [row.kategori_ana, row.kategori_alt, row.marka].filter(
      Boolean,
    ) as string[],
    features: Array.isArray(row.features) && row.features.length > 0 ? row.features : [
      { title: "Garanti", description: garantiLabel, active: true },
      { title: "Marka", description: row.marka || "—", active: true },
      { title: "KDV", description: `%${row.kdv ?? 18}`, active: true },
    ],
    showFeatures: row.show_features !== false,
    specs,
    specsTitle: row.specs_title || undefined,
    specsDescription: row.specs_description || undefined,
    showSpecs: row.show_specs !== false,
    benefits: [],
    benefitsTitle: row.benefits_title || undefined,
    benefitsDescription: row.benefits_description || undefined,
    showBenefits: row.show_benefits !== false,
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
    usage: [row.kategori_alt || row.kategori_ana].filter(Boolean) as string[],
    sideAttributes,
    technicalAttributes,
    metaTitle: searchTitle(row.urun_adi || row.stok_kodu || ""),
    metaDescription: row.short_description?.trim() ? excerpt(row.short_description) : undefined,
  };
}

export const getOksidProducts = cache(
  async function getOksidProducts(): Promise<OksidProduct[]> {
    try {
      const supabase = getSupabase();
      if (!supabase) return [];
      const data = await readPages((from,to)=>supabase.from("oksid_urunler").select("*")
        .eq("is_active",true).order("kategori_ana").order("urun_adi").order("id").range(from,to));
      return (data as any[]).map(normalizeOksidRow);
    } catch (err) {
      console.error("Error in getOksidProducts:", err);
      return [];
    }
  },
);

export const getOksidProductBySlug = cache(
  async function getOksidProductBySlug(
    slug: string,
  ): Promise<OksidProduct | null> {
    try {
      const supabase = getSupabase();
      if (!supabase) return null;
      const { data, error } = await supabase
        .from("oksid_urunler")
        .select("*")
        .eq("slug", slug)
        .eq("is_active", true)
        .maybeSingle();

      if (error || !data) return null;
      return normalizeOksidRow(data);
    } catch (err) {
      console.error("Error in getOksidProductBySlug:", err);
      return null;
    }
  },
);

// ─────────────────────────────────────────────────────────────────────────────
// MEGA MENU HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export type MegaMenuData = {
  title: string;
  eyebrow: string;
  insightTitle: string;
  insight: string;
  personas: { title: string; description: string; href: string }[];
  items: { title: string; href: string; image: string }[];
};

export const getMegaMenuData = cache(
  async function getMegaMenuData(key: string): Promise<MegaMenuData | null> {
    try {
      const supabase = getSupabase() as any;
      if (!supabase) return null;
      const { data: section, error: secError } = await supabase
        .from("mega_menu_sections")
        .select("*")
        .eq("menu_key", key)
        .eq("is_active", true)
        .maybeSingle();

      if (secError || !section) return null;

      const [personasRes, itemsRes] = await Promise.all([
        supabase
          .from("mega_menu_personas")
          .select("*")
          .eq("section_id", section.id)
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("mega_menu_items")
          .select("*")
          .eq("section_id", section.id)
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

      return {
        title: section.title,
        eyebrow: section.eyebrow,
        insightTitle: section.insight_title,
        insight: section.insight_body,
        personas: (personasRes.data || []).map((p: any) => ({
          title: p.title,
          description: p.description,
          href: p.href,
        })),
        items: (itemsRes.data || []).map((i: any) => ({
          title: i.title,
          href: i.href,
          image: i.image_url || "/images/alarm-sistemi.svg",
        })),
      };
    } catch (err) {
      console.error("Error in getMegaMenuData:", err);
      return null;
    }
  }
);

export const getAllMegaMenuSections = cache(
  async function getAllMegaMenuSections(): Promise<any[]> {
    try {
      const supabase = getSupabase() as any;
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("mega_menu_sections")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error || !data) return [];
      return data;
    } catch (err) {
      console.error("Error in getAllMegaMenuSections:", err);
      return [];
    }
  }
);

export const getMegaMenuAdmin = cache(
  async function getMegaMenuAdmin(key: string): Promise<any | null> {
    try {
      const supabase = getSupabase() as any;
      if (!supabase) return null;
      const { data: section, error: secError } = await supabase
        .from("mega_menu_sections")
        .select("*")
        .eq("menu_key", key)
        .maybeSingle();

      if (secError || !section) return null;

      const [personasRes, itemsRes] = await Promise.all([
        supabase
          .from("mega_menu_personas")
          .select("*")
          .eq("section_id", section.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("mega_menu_items")
          .select("*")
          .eq("section_id", section.id)
          .order("sort_order", { ascending: true }),
      ]);

      return {
        id: section.id,
        menu_key: section.menu_key,
        title: section.title,
        eyebrow: section.eyebrow,
        insight_title: section.insight_title,
        insight_body: section.insight_body,
        is_active: section.is_active,
        personas: (personasRes.data || []).map((p: any) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          href: p.href,
          sort_order: p.sort_order,
          is_active: p.is_active,
        })),
        items: (itemsRes.data || []).map((i: any) => ({
          id: i.id,
          title: i.title,
          href: i.href,
          image_url: i.image_url,
          sort_order: i.sort_order,
          is_active: i.is_active,
          source_type: i.source_type || "custom",
          source_id: i.source_id || undefined,
        })),
      };
    } catch (err) {
      console.error("Error in getMegaMenuAdmin:", err);
      return null;
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM BUILDER HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export type SystemBuilderItem = {
  id: string;
  group_id: string;
  source_type: "product" | "oksid";
  source_id: string;
  title: string;
  image: string;
  sort_order: number;
  is_active: boolean;
};

export type SystemBuilderGroup = {
  id: string;
  title: string;
  sort_order: number;
  is_active: boolean;
  items: SystemBuilderItem[];
};

export type SystemBuilderService = {
  id: string;
  title: string;
  description: string;
  image: string;
};

export const getSystemBuilderServices = cache(async function getSystemBuilderServices(): Promise<SystemBuilderService[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("services")
      .select("id, title, hero_description, intro_content, image_url")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data) return [];
    return (data as any[]).map((service) => ({
      id: String(service.id),
      title: String(service.title),
      description: String(service.hero_description || service.intro_content || ""),
      image: String(service.image_url || "/images/alarm-sistemi.svg"),
    }));
  } catch {
    return [];
  }
});

export const getSystemBuilderData = cache(
  async function getSystemBuilderData(): Promise<SystemBuilderGroup[]> {
    try {
      const supabase = getSupabase();
      if (!supabase) return [];
      const { data: groups, error: groupErr } = await supabase
        .from("system_builder_groups")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (groupErr || !groups) return [];

      const { data: items, error: itemErr } = await supabase
        .from("system_builder_items")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (itemErr || !items) {
        return groups.map((g: any) => ({
          id: g.id,
          title: g.title,
          sort_order: g.sort_order,
          is_active: g.is_active,
          items: [],
        }));
      }

      return groups.map((g: any) => ({
        id: g.id,
        title: g.title,
        sort_order: g.sort_order,
        is_active: g.is_active,
        items: items
          .filter((i: any) => i.group_id === g.id)
          .map((i: any) => ({
            id: i.id,
            group_id: i.group_id,
            source_type: i.source_type,
            source_id: i.source_id,
            title: i.product_name,
            image: i.image_url || "/images/alarm-sistemi.svg",
            sort_order: i.sort_order,
            is_active: i.is_active,
          })),
      }));
    } catch (err) {
      console.error("Error in getSystemBuilderData:", err);
      return [];
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// HOMEPAGE EDITABLE CONTENT HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export type FeaturedProduct = {
  id: string;
  source_id: string;
  source_type: "local" | "oksid";
  sort_order: number;
};

export const getHomepageFeaturedProducts = cache(
  async function getHomepageFeaturedProducts(): Promise<FeaturedProduct[]> {
    try {
      const supabase = getSupabase();
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("homepage_featured_products")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error || !data) return [];
      return data.map((item: any) => ({
        id: item.id,
        source_id: item.source_id,
        source_type: item.source_type,
        sort_order: item.sort_order ?? 0,
      }));
    } catch (err) {
      console.error("Error in getHomepageFeaturedProducts:", err);
      return [];
    }
  }
);

export type ServiceTab = {
  id: string;
  title: string;
  sort_order: number;
};

export type HomepageService = {
  id: string;
  tab_id: string;
  title: string;
  description: string;
  image: string;
  link: string;
  sort_order: number;
};

export const getHomepageServicesData = cache(
  async function getHomepageServicesData(): Promise<{ tabs: ServiceTab[]; services: HomepageService[] }> {
    try {
      const supabase = getSupabase();
      if (!supabase) return { tabs: [], services: [] };
      const [tabsRes, servicesRes] = await Promise.all([
        supabase
          .from("homepage_service_tabs")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("homepage_services")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

      return {
        tabs: (tabsRes.data || []).map((t: any) => ({
          id: t.id,
          title: t.title,
          sort_order: t.sort_order ?? 0,
        })),
        services: (servicesRes.data || []).map((s: any) => ({
          id: s.id,
          tab_id: s.tab_id,
          title: s.title,
          description: s.description || "",
          image: s.image || "/images/kamera-sistemi.svg",
          link: s.link || "#",
          sort_order: s.sort_order ?? 0,
        })),
      };
    } catch (err) {
      console.error("Error in getHomepageServicesData:", err);
      return { tabs: [], services: [] };
    }
  }
);

export type HomepageFaq = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
};

export const getHomepageFaqs = cache(
  async function getHomepageFaqs(): Promise<HomepageFaq[]> {
    try {
      const supabase = getSupabase();
      if (!supabase) return [];
      const { data, error } = await supabase
        .from("faqs")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error || !data) return [];
      return data.map((item: any) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        sort_order: item.sort_order ?? 0,
      }));
    } catch (err) {
      console.error("Error in getHomepageFaqs:", err);
      return [];
    }
  }
);


type FeaturedRow = {
  slug: string;
  title?: string;
  image_url?: string;
  categories?: { name: string };
  brands?: { name: string };
  urun_adi?: string;
  marka?: string;
  kategori_ana?: string;
  kategori_alt?: string;
  resimler?: string[];
};

type ProductCard = Pick<Product, "slug" | "name" | "brand" | "category" | "image">;

export async function getHomepageProductCards(): Promise<ProductCard[]> {
  const refs = await getHomepageFeaturedProducts();
  const supabase = getSupabase();
  const cards = new Map<string, ProductCard>();
  if (supabase && refs.length) {
    // The editor stores slugs. Each catalog has its own slug namespace.
    await Promise.all((["local", "oksid"] as const).map(async (source) => {
      const slugs = refs.filter(ref => ref.source_type === source).map(ref => ref.source_id);
      if (!slugs.length) return;
      const local = source === "local";
      const { data, error } = await supabase
        .from(local ? "products" : "oksid_urunler")
        .select(local
          ? "slug,title,image_url,categories(name),brands(name)"
          : "slug,urun_adi,marka,kategori_ana,kategori_alt,resimler")
        .eq("is_active", true)
        .in("slug", slugs);
      if (error) {
        console.warn("Featured products unavailable", source, error.message);
        return;
      }
      const rows: FeaturedRow[] = data ?? [];
      for (const row of rows) {
        cards.set(source + ":" + row.slug, {
          slug: row.slug,
          name: (local ? row.title : row.urun_adi) || "",
          brand: (local ? row.brands?.name : row.marka) || "PrimeSec",
          category: local ? row.categories?.name || "Güvenlik Sistemleri" : row.kategori_alt || row.kategori_ana || "Diğer",
          image: (local ? row.image_url : row.resimler?.[0]) || "/images/alarm-sistemi.svg",
        });
      }
    }));
  }
  const selected = refs.map(ref => cards.get(ref.source_type + ":" + ref.source_id))
    .filter((card): card is ProductCard => Boolean(card));
  return supabase || selected.length ? selected : staticProducts.map(({ slug, name, brand, category, image }) =>
    ({ slug, name, brand, category, image }));
}


// Only fetch visible card fields from the current category, in slug order.
// Wrap around for the last models instead of linking every page to the first four.
export async function getRelatedOksidCards(slug: string, category: string, subcategory?: string) {
  const supabase = getSupabase();
  if (!supabase || !(subcategory || category)) return [];
  const query = () => supabase.from("oksid_urunler")
    .select("slug,urun_adi,stok_kodu,kategori_ana,kategori_alt,marka,resimler,short_description,garanti_ay,technical_attributes,show_specs")
    .eq("is_active", true)
    .eq(subcategory ? "kategori_alt" : "kategori_ana", subcategory || category)
    .order("slug");
  const next = await query().gt("slug", slug).limit(4);
  if (next.error) {
    console.warn("Related products unavailable", next.error.message);
    return [];
  }
  const rows = [...next.data];
  if (rows.length < 4) {
    const first = await query().lt("slug", slug).limit(4 - rows.length);
    if (first.data) rows.push(...first.data);
  }
  return rows.map(normalizeOksidRow);
}


export const getPublishedProjects = cache(async () => {
  const db = getSupabase();
  if (!db) return [];
  const { data, error } = await db.from("projects").select("*")
    .eq("status", "published").order("sort_order").order("updated_at", { ascending: false });
  if (error) {
    console.warn("Project listing unavailable", error.message);
    return [];
  }
  return (data as Record<string, unknown>[]).flatMap(row => {
    const field = (key: string) => String(row[key] || "").trim();
    const slug = field("slug");
    const title = field("title");
    const content = field("content");
    const summary = field("summary") || excerpt(content);
    if (!slug || slug.includes("/") || !title || !summary) return [];
    const images = [field("image_url"), ...(Array.isArray(row.gallery) ? row.gallery : [])]
      .filter((img): img is string => typeof img === "string" && /^(?:https:\/\/|\/(?!\/))/.test(img));
    return [{ slug, title, summary, content, images: [...new Set(images)], location: field("location"),
      alt: field("image_alt") || title, metaTitle: field("meta_title") || searchTitle(title),
      description: field("meta_description") || summary, canonicalUrl: field("canonical_url"),
      robotsIndex: field("robots_index") || "index", robotsFollow: field("robots_follow") || "follow",
      sitemapInclude: row.sitemap_include !== false, redirectTo: field("redirect_to") }];
  });
});


export const getOksidCardIndex = cache(async () => {
  const db = getSupabase();
  if (!db) return [];
  const data = await readPages((from,to)=>db.from("oksid_urunler")
    .select("id,slug,urun_adi,stok_kodu,kategori_ana,kategori_alt,marka,resimler,short_description,features,garanti_ay,kdv")
    .eq("is_active",true).order("kategori_ana").order("urun_adi").order("id").range(from,to));
  return data.map((row: any) => ({
    id: row.id, slug: row.slug, name: row.urun_adi || row.stok_kodu, code: row.stok_kodu,
    category: row.kategori_ana || "", categoryAlt: row.kategori_alt || "", brand: row.marka || "",
    usage: [row.kategori_alt || row.kategori_ana].filter(Boolean),
    features: Array.isArray(row.features) && row.features.length ? row.features : [
      {title:"Garanti",description:row.garanti_ay > 0 ? row.garanti_ay + " Ay" : "Belirtilmemiş"},
      {title:"Marka",description:row.marka || "—"}, {title:"KDV",description:"%" + (row.kdv ?? 18)}
    ],
    tags: [row.kategori_ana, row.kategori_alt, row.marka].filter(Boolean),
    image: row.resimler?.[0] || "/images/alarm-sistemi.svg", description: row.short_description || "",
  }));
});

export const activeCatalogBrands = unstable_cache(async () => {
  const db = getSupabase();
  if (!db) return catalogBrands(staticProducts.map(p=>p.brand));
  const [local,xml] = await Promise.all([
    readPages((from,to)=>db.from("products").select("brands(name)").eq("is_active",true).order("id").range(from,to)),
    readPages((from,to)=>db.from("oksid_urunler").select("marka").eq("is_active",true).order("id").range(from,to))
  ]);
  return catalogBrands([...local.map((p:any)=>p.brands?.name || "PrimeSec"),...xml.map((p:any)=>p.marka)]);
}, ["active-catalog-brands"], {revalidate:3600,tags:["catalog-brands"]});
