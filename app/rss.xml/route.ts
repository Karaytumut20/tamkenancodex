import { siteConfig } from "@/data/site";
import { getBlogPosts } from "@/lib/db";
import { isIndexableEntry, resolveCanonicalUrl } from "@/lib/seo";

export const revalidate = 3600;

function xml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET() {
  const posts = await getBlogPosts();
  const items = posts
    .filter((post) => isIndexableEntry(post, `/blog/${post.slug}`))
    .slice(0, 30)
    .map((post) => `<item><title>${xml(post.title)}</title><link>${xml(resolveCanonicalUrl(`/blog/${post.slug}`))}</link><description>${xml(post.description)}</description><pubDate>${new Date(post.date).toUTCString()}</pubDate></item>`)
    .join("");

  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(siteConfig.name)} Blog</title><link>${siteConfig.siteUrl}/blog</link><description>${xml(siteConfig.description)}</description>${items}</channel></rss>`, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
