"use server";

import { requireAdmin } from "@/lib/admin/auth";
import { refreshCatalog } from "@/lib/admin/catalog";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function archiveProduct(id: string, type: "product" | "oksid", restore = false) {
  await requireAdmin(["super_admin", "editor"]);
  const db = await createSupabaseServerClient();
  const { error } = await db.from(type === "product" ? "products" : "oksid_urunler")
    .update({ archived_at: restore ? null : new Date().toISOString(), is_active: false })
    .eq("id", id).select("id").single();
  if (error) throw new Error(error.message);
  refreshCatalog();
}

export async function getEditorialIndex(blog: boolean) {
  await requireAdmin(["super_admin","editor"]);
  const db = await createSupabaseServerClient();
  const { readPages } = await import("@/lib/read-pages");
  if (blog) {
    const rows = await readPages((from,to)=>db.from("blog_posts").select("id,title,excerpt,slug").order("id").range(from,to));
    return rows.map(r=>({id:r.id,name:r.title,summary:r.excerpt,slug:r.slug,sku:"",archived:false,href:`/admin/blog/${r.id}/edit`}));
  }
  const [manual,xml] = await Promise.all([
    readPages((from,to)=>db.from("products").select("id,title,short_description,sku,slug,archived_at").order("id").range(from,to)),
    readPages((from,to)=>db.from("oksid_urunler").select("id,urun_adi,short_description,stok_kodu,slug,archived_at").order("id").range(from,to))
  ]);
  return [
    ...manual.map(r=>({id:r.id,name:r.title,summary:r.short_description,sku:r.sku,slug:r.slug,archived:!!r.archived_at,href:`/admin/products/${r.id}/edit`})),
    ...xml.map(r=>({id:r.id,name:r.urun_adi,summary:r.short_description,sku:r.stok_kodu,slug:r.slug,archived:!!r.archived_at,href:`/admin/products/xml/${r.id}/edit`}))
  ];
}
