import { readPages } from "@/lib/read-pages";
import { requireAdmin } from "@/lib/admin/auth";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ProtectedAdminPage } from "@/components/admin/ProtectedAdminPage";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProductList } from "@/components/admin/ProductList";
import { InlineCreateModal } from "@/components/admin/InlineCreateModal";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { getResourceByKey } from "@/lib/admin/resources";

export default async function ProductsPage() {
  const supabase = await createSupabaseServerClient();
  const productResource = getResourceByKey("products");
  if (!productResource) throw new Error("Ürün kaynağı bulunamadı.");

  await requireAdmin(productResource.roles);
  const [products, oksidList, history] = await Promise.all([
    readPages((from,to) => supabase.from("products").select("id,title,sku,is_active,updated_at,archived_at").order("id").range(from,to)),
    readPages((from,to) => supabase.from("oksid_urunler").select("id,urun_adi,stok_kodu,kategori_ana,kategori_alt,is_active,updated_at,archived_at", {count:"exact"}).order("id").range(from,to), 500),
    supabase.from("catalog_history").select("id,slug,action,actor,changed_at").order("id",{ascending:false}).limit(40)
  ]);
  const oksidKategoriler: Record<string, number> = {};
  const active = oksidList.filter(row => row.is_active);
  const oksidCount = active.length;
  for (const row of active) {
    const key = row.kategori_alt || row.kategori_ana || "Diğer";
    oksidKategoriler[key] = (oksidKategoriler[key] || 0) + 1;
  }
  const allRows = [
    ...(products || []).map(p => ({
      id: p.id,
      title: p.title, sku:p.sku, archived:p.archived_at != null,
      is_active: p.is_active,
      updated_at: p.updated_at,
      type: "product" as const
    })),
    ...oksidList.map(p => ({
      id: p.id,
      title: p.urun_adi, sku:p.stok_kodu, archived:p.archived_at != null,
      is_active: p.is_active,
      updated_at: p.updated_at,
      type: "oksid" as const
    }))
  ].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

  return (
    <ProtectedAdminPage roles={productResource.roles}>
      <AdminPageHeader
        title="📦 Ürünler"
        description="Ürünlerinizi buradan ekleyin, düzenleyin veya silin."
        action={
          <div className="flex items-center gap-3">
            <Link prefetch={false}
              href="/admin/oksid-sync"
              className="inline-flex h-12 items-center gap-2 rounded-xl border-2 border-cyan-200 bg-cyan-50 px-5 text-sm font-black text-cyan-700 hover:bg-cyan-100 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Oksid Sync
            </Link>
            <InlineCreateModal
              title="Yeni Ürün Ekle"
              description="Ürünü bu sayfadan ayrılmadan oluşturun."
              buttonLabel="Yeni Ürün Ekle"
              buttonClassName="inline-flex h-12 items-center gap-2 rounded-xl bg-cyan-600 border-2 border-cyan-700 px-6 text-base font-black text-white hover:bg-cyan-700 transition-colors"
            >
              <ResourceForm resource={productResource} row={null} catalogCategories={Object.keys(oksidKategoriler)} />
            </InlineCreateModal>
          </div>
        }
      />

      {/* Oksid Ürün Özeti */}
      {oksidCount > 0 && (
        <div className="mb-6 rounded-2xl border-2 border-cyan-100 bg-cyan-50 p-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs font-black text-cyan-600 uppercase tracking-wider">
                Oksid XML Entegrasyonu
              </p>
              <p className="mt-1 text-2xl font-black text-slate-800">
                {oksidCount.toLocaleString("tr-TR")}{" "}
                <span className="text-base font-bold text-slate-500">ürün aktif</span>
              </p>
            </div>
            <Link prefetch={false}
              href="/admin/oksid-sync"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-cyan-600 text-white text-sm font-black hover:bg-cyan-700 transition-colors shrink-0"
            >
              <RefreshCw className="h-4 w-4" />
              Yeniden Çek
            </Link>
          </div>

          {/* Kategori dağılımı */}
          {Object.keys(oksidKategoriler).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(oksidKategoriler)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 10)
                .map(([kat, sayi]) => (
                  <span
                    key={kat}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-white px-3 py-1 text-xs font-extrabold text-slate-600"
                  >
                    {kat}
                    <span className="rounded-full bg-cyan-100 text-cyan-700 px-1.5 py-0.5">
                      {sayi}
                    </span>
                  </span>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Tüm Ürünler Listesi (Manuel + Oksid) */}
      <div className="mb-4">
        <p className="text-sm font-black text-slate-500 uppercase tracking-wider">
          Ürünler ({allRows.filter(row=>!row.archived).length}) · Arşiv ({allRows.filter(row=>row.archived).length})
        </p>
      </div>

      <details className="mb-5 rounded-xl border bg-white p-4 text-sm">
        <summary className="cursor-pointer font-bold">Ürün işlem geçmişi · son 40 işlem</summary>
        {history.error && <p>Geçmiş yüklenemedi.</p>}
        {history.data?.map(item => <p key={item.id} className="break-words border-b py-2">
          {new Date(item.changed_at).toLocaleString("tr-TR")} · {({
            INSERT:"Eklendi", UPDATE:"Güncellendi", ARCHIVE:"Arşivlendi", RESTORE:"Geri alındı",
            PUBLISH:"Yayınlandı", UNPUBLISH:"Pasife alındı", DELETE:"Silindi"
          } as Record<string,string>)[item.action]} · {item.slug} · {item.actor || "Sistem / XML"}
        </p>)}
      </details>
      <ProductList initialProducts={allRows} />
    </ProtectedAdminPage>
  );
}
