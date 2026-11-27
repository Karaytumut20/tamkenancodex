import { bayifiProfileUrl, googleBusinessProfileUrl, siteConfig } from "@/data/site";

export const organizationId = siteConfig.siteUrl + "/#organization";
export const websiteId = siteConfig.siteUrl + "/#website";

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http")
        ? item.url
        : `${siteConfig.siteUrl}${item.url}`,
    })),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function organizationSchema(settings: typeof siteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId,
    name: settings.name,
    legalName: settings.legalName,
    url: siteConfig.siteUrl + "/",
    logo: siteConfig.siteUrl + "/images/android-chrome-512x512.png",
    email: settings.email,
    telephone: settings.phone,
    address: settings.address,
    areaServed: ["İstanbul", "Kocaeli"],
    sameAs: [...siteConfig.social, bayifiProfileUrl, googleBusinessProfileUrl],
  };
}
