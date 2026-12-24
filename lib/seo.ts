import type { Metadata } from "next";
import { searchCopy } from "@/data/search-copy";
import { siteConfig } from "@/data/site";
import legacyRedirects from "@/data/legacy-redirects.json";

type SeoInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  robotsIndex?: string;
  robotsFollow?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  article?: { publishedTime: string; modifiedTime?: string; section?: string };
};

export function resolveCanonicalUrl(path: string, canonicalUrl?: string) {
  const fallback = new URL(path, siteConfig.siteUrl);
  if (!canonicalUrl || !/^(?:https?:\/\/|\/)/i.test(canonicalUrl.trim())) {
    return fallback.toString();
  }

  try {
    const canonical = new URL(canonicalUrl.trim(), siteConfig.siteUrl);
    const site = new URL(siteConfig.siteUrl);
    const canonicalHost = canonical.hostname.replace(/^www\./i, "");
    const siteHost = site.hostname.replace(/^www\./i, "");

    // The bare domain permanently redirects to www. Keep one canonical host
    // even when an older CMS record still contains the bare-domain URL.
    if (canonicalHost === siteHost) {
      canonical.protocol = site.protocol;
      canonical.host = site.host;
      canonical.pathname = canonical.pathname.replace(/\/+$/, "") || "/";
    }

    canonical.hash = "";
    return canonical.toString();
  } catch {
    return fallback.toString();
  }
}

type SearchEntry = {
  isActive?: boolean;
  sitemapInclude?: boolean;
  robotsIndex?: string;
  redirectTo?: string;
  canonicalUrl?: string;
};

const redirectedPaths = new Map(Object.entries(legacyRedirects));

export function resolveLegacyPath(path: string) {
  return redirectedPaths.get(path.replace(/\/+$/, "")) ?? path;
}

export function isIndexableEntry(entry: SearchEntry, path: string) {
  if (entry.isActive === false || entry.sitemapInclude === false || entry.robotsIndex === "noindex" || entry.redirectTo || redirectedPaths.has(path)) {
    return false;
  }

  const canonical = new URL(resolveCanonicalUrl(path, entry.canonicalUrl));
  const expected = new URL(path, siteConfig.siteUrl);
  return canonical.origin === expected.origin && !canonical.search &&
    canonical.pathname.replace(/\/+$/, "") === expected.pathname.replace(/\/+$/, "");
}

export function buildMetadata({
  title: originalTitle,
  description: originalDescription,
  path = "/",
  image = "/images/primesec-hero-cctv-v2.webp",
  robotsIndex = "index",
  robotsFollow = "follow",
  canonicalUrl,
  ogTitle,
  ogDescription,
  twitterTitle,
  twitterDescription,
  twitterImage,
  article,
}: SeoInput): Metadata {
  const { title, description } = searchCopy(path, originalTitle, originalDescription);
  const url = resolveCanonicalUrl(path, canonicalUrl);
  const imageUrl = new URL(
    twitterImage || image,
    siteConfig.siteUrl,
  ).toString();
  const mainImageUrl = new URL(image, siteConfig.siteUrl).toString();

  return {
    title,
    description,
    alternates: { canonical: url, types: { "application/rss+xml": "/rss.xml" } },
    robots: {
      index: robotsIndex === "index",
      follow: robotsFollow === "follow",
      "max-image-preview": "large",
    },
    openGraph: {
      title: ogTitle || title,
      description: ogDescription || description,
      url,
      siteName: siteConfig.name,
      ...(article ? { type: "article" as const, ...article } : { type: "website" as const }),
      images: [
        {
          url: mainImageUrl,
          alt: ogTitle || title,
        },
      ],
      locale: "tr_TR",
    },
    twitter: {
      card: "summary_large_image",
      title: twitterTitle || title,
      description: twitterDescription || description,
      images: [imageUrl],
    },
  };
}
