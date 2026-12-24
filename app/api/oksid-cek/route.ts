import { NextResponse } from "next/server";
import { refreshCatalog } from "@/lib/admin/catalog";
import { readPages } from "@/lib/read-pages";
import { XMLParser } from "fast-xml-parser";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

// ─────────────────────────────────────────────────────────────────────────────
// Sabitler
// ─────────────────────────────────────────────────────────────────────────────

const OKSID_DETAY_URL =
  "https://www.oksid.com.tr/services/bayixmldetay.php?2415818c-73d2-0419-504a-d6977146312a";

// İstediğimiz Hard Disk alt kategorileri
const GECERLI_DISK_ALT_KATEGORILER = new Set([
  "Nas Ssd Diskler",
  "Taşınabilir Ssd Diskler",
  "Sata Diskler",
  "Güvenlik 7/24 Diskleri",
  "Nas Diskler",
  "Ssd Diskler",
]);

// ─────────────────────────────────────────────────────────────────────────────
// Yardımcı: Türkçe karakterleri normalize edip slug üretir
// ─────────────────────────────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ─────────────────────────────────────────────────────────────────────────────
// Yardımcı: HTTPS URL'yi string olarak indirir
// ─────────────────────────────────────────────────────────────────────────────
async function fetchXmlText(url: string): Promise<string> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(60_000),
    headers: { "User-Agent": "PrimeSec-Product-Sync/1.0" },
  });
  if (!response.ok) throw new Error(`XML kaynağı ${response.status} yanıtı verdi.`);
  return response.text();
}

// ─────────────────────────────────────────────────────────────────────────────
// Filtreleme mantığı
// ─────────────────────────────────────────────────────────────────────────────
function urunEklenecekMi(anaGrup: string, altGrup: string): boolean {
  if (anaGrup === "Güvenlik Ürünleri") return true;
  if (anaGrup === "Hard Diskler" && GECERLI_DISK_ALT_KATEGORILER.has(altGrup))
    return true;
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stok satırından resim dizisi çıkart (Res1..Res15)
// ─────────────────────────────────────────────────────────────────────────────
function resimlerCikar(stok: Record<string, string>): string[] {
  const resimler: string[] = [];
  for (let i = 1; i <= 15; i++) {
    const val = stok[`Res${i}`] || stok[`res${i}`];
    if (!val || !String(val).trim()) continue;
    const raw = String(val).trim().replace(/&amp;/g, "&");
    const normalized = raw.startsWith("//") ? `https:${raw}` : raw;
    if (/^https?:\/\//i.test(normalized)) resimler.push(normalized);
  }
  return Array.from(new Set(resimler));
}

// ─────────────────────────────────────────────────────────────────────────────
// Stok satırından özellik JSON'u çıkart (Oz1/OzDeg1..Oz30/OzDeg30)
// ─────────────────────────────────────────────────────────────────────────────
function ozelliklerCikar(stok: Record<string, string>): Record<string, string> {
  const obj: Record<string, string> = {};
  for (let i = 1; i <= 30; i++) {
    const ad = stok[`Oz${i}`];
    const deger = stok[`OzDeg${i}`];
    if (ad && ad.trim() && deger && deger.trim()) {
      obj[ad.trim()] = deger.trim();
    }
  }
  return obj;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/oksid-cek
// ─────────────────────────────────────────────────────────────────────────────
export async function POST() {
  const sessionClient = await createSupabaseServerClient();
  const { data: { user } } = await sessionClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bu işlem için yönetici oturumu gerekli." }, { status: 401 });
  }
  const { data: allowed } = await sessionClient.rpc("admin_can_manage_content");
  if (allowed !== true) return NextResponse.json({ error: "Düzenleme yetkisi gerekli." }, { status: 403 });
  // Service Role Key ile Supabase bağlantısı (admin yetkisi gerekir)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      {
        error:
          "NEXT_PUBLIC_SUPABASE_URL veya SUPABASE_SERVICE_ROLE_KEY tanımlı değil.",
      },
      { status: 500 },
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  try {
    // 1. XML metnini indir
    console.log("[oksid-cek] XML indiriliyor...");
    const xmlMetin = await fetchXmlText(OKSID_DETAY_URL);

    // 2. Parse et
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "",
      parseAttributeValue: false,
      parseTagValue: false,
      isArray: (tagName) => tagName === "Stok",
    });
    const parsed = parser.parse(xmlMetin);

    // XML yapısı: <root><Stok ...> veya <StokListesi><Stok ...>
    const stokListesi: Record<string, string>[] =
      parsed?.root?.Stok ||
      parsed?.StokListesi?.Stok ||
      parsed?.Stok ||
      [];

    if (!Array.isArray(stokListesi) || stokListesi.length === 0) {
      return NextResponse.json(
        { error: "XML'den ürün listesi okunamadı veya boş geldi." },
        { status: 422 },
      );
    }

    console.log(`[oksid-cek] Toplam XML satırı: ${stokListesi.length}`);

    // 3. Filtrele & Supabase'e yaz
    let islenen = 0;
    let atlanan = 0;
    const hatalar: string[] = [];

    // Batch upsert için liste
    const upsertBatch: (Record<string, unknown> & { stok_kodu: string; slug: string })[] = [];
    const materialBatch: Record<string, unknown>[] = [];

    const existing = await readPages((from, to) => supabase.from("oksid_urunler")
      .select("stok_kodu,slug,barkod,urun_adi").order("id").range(from,to));
    const manual = await readPages((from, to) => supabase.from("products")
      .select("sku,slug").order("id").range(from,to));
    const normalize = (code: string | null) => (code || "").trim().toLowerCase();
    const known = new Map(existing.map(row => [normalize(row.stok_kodu), row]));
    const paths = new Set(["katalog", ...existing.map(row => row.slug), ...manual.map(row => row.slug)]);
    const reserved = new Set(manual.map(row => normalize(row.sku || "")));
    const barcodeOwners = new Map(existing.filter(row => row.barkod && !/^0+$/.test(row.barkod))
      .map(row => [row.barkod, row.stok_kodu]));
    const names = new Map(existing.map(row => [normalize(row.urun_adi),row.stok_kodu]));
    let failed = 0;
    for (const stok of stokListesi) {
      const anaGrup = (stok["AnaGrup_Ad"] || "").trim();
      const altGrup = (stok["AltGrup_Ad"] || "").trim();

      if (!urunEklenecekMi(anaGrup, altGrup)) {
        atlanan++;
        continue;
      }

      let stokKodu = (stok["Kod"] || "").trim();
      const urunAdi = (stok["Ad"] || "").trim();

      if (!stokKodu || !urunAdi) {
        failed++;
        hatalar.push("Ürün adı veya stok kodu eksik.");
        continue;
      }

      const key = normalize(stokKodu);
      const previous = known.get(key);
      const barcode = (stok["Barkod"] || stok["barkod"] || "").trim();
      const oldCode = barcodeOwners.get(barcode) || names.get(normalize(urunAdi));
      stokKodu = previous?.stok_kodu || stokKodu;
      const slug = previous?.slug || slugify(stokKodu + "-" + urunAdi);
      if (reserved.has(key) || !slug || (!previous && (paths.has(slug) || oldCode))) {
        failed++;
        hatalar.push(oldCode && !previous ? `${stokKodu}: olası kod değişikliği, ${oldCode} ile karşılaştırın.`
          : `${stokKodu}: stok kodu veya ürün adresi çakışıyor.`);
        continue;
      }
      reserved.add(key);
      paths.add(slug);
      if (barcode && !/^0+$/.test(barcode)) barcodeOwners.set(barcode, stokKodu);
      const resimler = resimlerCikar(stok);
      const ozellikler = ozelliklerCikar(stok);

      const paket = {
        stok_kodu: stokKodu,
        slug,
        urun_adi: urunAdi,
        kategori_ana: anaGrup,
        kategori_alt: altGrup,
        marka: (stok["Marka_Ismi"] || stok["Marka"] || "").trim() || null,
        stok_adet: parseInt(stok["Miktar"] || "0", 10) || 0,
        garanti_ay: parseInt(stok["Garanti"] || "0", 10) || 0,
        desi: parseFloat(stok["Desi"] || "0") || 0,
        kdv: parseInt(stok["Kdv"] || "18", 10) || 18,
        barkod: (stok["Barkod"] || stok["barkod"] || "").trim() || null,
        resimler: resimler.length > 0 ? resimler : null,
        ozellikler:
          Object.keys(ozellikler).length > 0 ? ozellikler : null,
        // Yayın ve arşiv alanları yalnızca yönetici tarafından değiştirilir.
        // FİYAT / DÖVİZ BİLGİSİ YOK — kasıtlı olarak dahil edilmedi
      };

      upsertBatch.push(paket);
      materialBatch.push({
        name: urunAdi,
        category: altGrup || anaGrup,
        brand: paket.marka,
        barcode: paket.barkod,
        sku: stokKodu,
        stock_quantity: paket.stok_adet,
        min_stock_level: 0,
        supplier: "Oksid XML",
        description: "Oksid ürün kataloğundan otomatik aktarıldı.",

        updated_at: new Date().toISOString(),
      });

    }

    // Batch'lere böl (Supabase tek seferde max ~500 satır önerilir)
    const BATCH_SIZE = 200;
    let stogaAktarilan = 0;
    let stockFailed = 0;
    // Split failed batches to isolate bad records without losing valid neighbours.
    async function write(start: number, end: number, depth = 0): Promise<void> {
      const batch = upsertBatch.slice(start, end);
      const { error } = await supabase.from("oksid_urunler")
        .upsert(batch, {onConflict:"stok_kodu", defaultToNull:false});
      if (error) {
        if (end - start > 1 && depth < 8 && /^2[23]/.test(error.code)) {
          const mid = Math.floor((start + end) / 2);
          await write(start, mid, depth + 1);
          await write(mid, end, depth + 1);
          return;
        }
        failed += batch.length;
        hatalar.push(`${batch[0].stok_kodu} (${batch.length} ürün): ${error.message}`);
        return;
      }
      islenen += batch.length;
      const stock = await supabase.from("materials")
        .upsert(materialBatch.slice(start,end), { onConflict:"sku", defaultToNull:false });
      if (stock.error) {
        stockFailed += batch.length;
        hatalar.push("Stok aktarımı: " + stock.error.message);
      } else stogaAktarilan += batch.length;
    }
    try {
      for (let i = 0; i < upsertBatch.length; i += BATCH_SIZE)
        await write(i, Math.min(i + BATCH_SIZE, upsertBatch.length));
    } finally {
      if (islenen) refreshCatalog();
    }
    const success = hatalar.length === 0;
    return NextResponse.json({
      success, islenen, stogaAktarilan, atlanan, failed, stockFailed, hatalar,
      error: success ? undefined : `${islenen} ürün kaydedildi, ${failed} ürün ve ${stockFailed} stok kaydı başarısız. ${hatalar.slice(0,5).join(" · ")}`,
    }, {status:success ? 200 : 422});
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[oksid-cek] Hata:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
