import { siteConfig } from "@/data/site";
import type { Product } from "@/data/products";

export function normalizeWhatsAppNumber(phone?: string) {
  let digits = (phone || siteConfig.whatsapp).replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) return `90${digits.slice(1)}`;
  if (digits.length === 10) return `90${digits}`;
  return digits;
}

export function phoneCallUrl(phone: string) {
  const normalized = normalizeWhatsAppNumber(phone);
  return normalized ? `tel:+${normalized}` : "#";
}

export function customerWhatsappUrl(phone: string, customerName?: string) {
  const greeting = customerName
    ? `Merhaba ${customerName}, PrimeSec Teknoloji'den ulaşıyoruz.`
    : "Merhaba, PrimeSec Teknoloji'den ulaşıyoruz.";
  return directWhatsappUrl(greeting, phone);
}

export function whatsappUrl(message: string, phone?: string) {
  return directWhatsappUrl(message, phone || siteConfig.whatsapp);
}

export function directWhatsappUrl(message: string, phone: string) {
  return `https://wa.me/${normalizeWhatsAppNumber(phone)}?text=${encodeURIComponent(message)}`;
}

export function productWhatsappUrl(product: Product, phone?: string) {
  return whatsappUrl(`Merhaba, PrimeSec Teknoloji web sitenizde yer alan ürün hakkında bilgi almak istiyorum.

Ürün Adı: ${product.name}
${product.code ? `Ürün Kodu: ${product.code}\n` : ""}Ürün URL: ${siteConfig.siteUrl}/urunler/${product.slug}

Bu ürün için detaylı bilgi ve teklif alabilir miyim?`, phone);
}
