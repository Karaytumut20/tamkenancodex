"use client";

import { useEffect, useRef, useState } from "react";
import { slugify } from "@/lib/slug";
import { searchCopy } from "@/data/search-copy";
import { editorialSummary } from "@/data/search-summaries";
import { getEditorialIndex } from "@/app/admin/products/actions";
import { excerpt, productCopy, readingTime, searchTitle } from "@/lib/content-assistant";

export function ContentAssistant({ kind, category, currentSlug, recordId, categories, wasPublished }: { wasPublished:boolean; kind: string; category: string; currentSlug:string; recordId:string; categories:string[] }) {
  const panel = useRef<HTMLDivElement>(null);
  const blog = kind === "blog";
  const [preview, setPreview] = useState({ title: "", description: "", note: "" });
  const [notes, setNotes] = useState(["", "", ""]);
  const [check,setCheck] = useState({path:"",warning:"",href:"",notes:""});
  const [message, setMessage] = useState("");
  useEffect(() => {
    const form = panel.current?.closest("form");
    if (!form) return;
    let timer: number;
    let active = true;
    let rows: Awaited<ReturnType<typeof getEditorialIndex>> = [];
    let unavailable = false;
    getEditorialIndex(blog).then(result => {
      if (active) { rows = result.filter(row=>row.id!==recordId); refresh(); }
    }).catch(()=>{ if (active) { unavailable = true; refresh(); } });
    let blocked = "";
    function guard(e: SubmitEvent) {
      refresh();
      if (blocked) {
        e.preventDefault();
        panel.current?.scrollIntoView({block:"center"});
      }
    }
    form.addEventListener("submit",guard);
    function refresh() {
      if (!form) return;
      const data = new FormData(form);
      const field = (name: string) => String(data.get(name) || "").trim();
      const name = field("title") || field("urun_adi");
      const content = field("content");
      const attributes = (key: string) => {
        try { return JSON.parse(field(key)); } catch { return []; }
      };
      const copy = productCopy({ name, category: field("categories_list") || category,
        code: field("sku") || field("stok_kodu"), technicalAttributes: attributes("technical_attributes"),
        sideAttributes: attributes("side_attributes") });
      const slug = kind==="oksidProducts" ? currentSlug : slugify(field("slug") || name);
      const sku = (field("sku") || field("stok_kodu")).toLowerCase();
      let jsonError = false;
      if (field("json_ld")) {
        try { JSON.parse(field("json_ld")); } catch { jsonError = true; }
      }
      const conflict = rows.find(r => sku && String(r.sku || "").trim().toLowerCase()===sku)
        || rows.find(r=>slug && r.slug===slug);
      const summary = field("short_description") || field("excerpt") || excerpt(content);
      const tokens = new Set(slugify(summary).split("-").filter(Boolean));
      const similar = rows.find(r=>{
        if (name && slugify(r.name || "")===slugify(name)) return true;
        if (!summary || !r.summary) return false;
        const words = new Set(slugify(r.summary).split("-"));
        const overlap = [...tokens].filter(w=>words.has(w)).length;
        return overlap >= 0.8 * Math.max(tokens.size,words.size);
      });
      const suggestion = !blog && !field("categories_list") && categories.find(c=>
        slugify(c).split("-").some(word=>word.length>=4 && slugify(name).includes(word.replace(/lar$|ler$/,""))));
      const notes = [
        unavailable && "Benzerlik denetimi yapılamadı.",
        !field(blog?"cover_image_url":"image_url") && kind!=="oksidProducts" && "Görsel ekleyin.",
        !blog && !sku && "Model veya stok kodu girin.",
        !blog && !attributes("technical_attributes")?.length && "Teknik özellikleri kontrol edin.",
        kind==="products" && !field("usage_areas") && "Kullanım alanını açıklayın.",
        suggestion && "Önerilen kategori: "+suggestion,
        similar && "Benzer içerik: "+similar.name
      ].filter(Boolean).join(" ");
      blocked = jsonError ? "Gelişmiş alanlardaki JSON biçimini kontrol edin." : conflict ? (conflict.archived ? "Ürün geri dönüşüm kutusunda. Önce geri yükleyin." : "Bu kod veya adres kullanılıyor. Mevcut kaydı düzenleyin.")
        : !blog && (!slug || slug==="katalog") ? "Geçerli bir ürün adresi gerekli."
        : kind==="products" && !wasPublished && field("is_active") && (!sku || !field("image_url") || !(summary || attributes("technical_attributes")?.length))
          ? "Yayın için ürün kodu, görsel ve kısa açıklama veya teknik özellik ekleyin. Taslak için Sitede Gösterilsin seçimini kaldırın."
        : blog && field("status")==="published" && !content ? "Yayınlamak için yazıyı ekleyin." : "";
      setCheck({path:slug ? (blog?"/blog/":"/urunler/")+slug : "",warning:blocked,
        href:conflict?.archived?"/admin/products":conflict?.href || similar?.href || "",notes});
      const title = field("meta_title") || (name ? searchTitle(name) : "");
      const description = field("meta_description") || (blog ? field("excerpt") || excerpt(content || name) :
        excerpt(field("short_description")) || (name ? copy.description : ""));
      setPreview({
        ...(blog ? searchCopy("/blog/" + slug, title, editorialSummary(description)) : { title, description }),
        note: blog ? (content ? (field("reading_time") || readingTime(content)) + " okuma" : "Yazı içeriği henüz boş.") :
          "Model kodunu ve doğruladığınız özellikleri girin. Fiyat, müşteri bilgisi veya alış maliyeti eklemeyin.",
      });
    }
    function schedule() { window.clearTimeout(timer); timer = window.setTimeout(refresh, 180); }
    refresh();
    form.addEventListener("input", schedule);
    form.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      active=false;
      form.removeEventListener("submit",guard);
      form.removeEventListener("input", schedule);
      form.removeEventListener("change", schedule);
    };
  }, [blog, category, kind, currentSlug, recordId, categories, wasPublished]);

  function compose() {
    const field = panel.current?.closest("form")?.querySelector<HTMLTextAreaElement>('textarea[name="content"]');
    if (!field) return;
    if (field.value.trim()) return setMessage("Mevcut yazı korundu. Bu araç yalnızca boş yazı alanına aktarır.");
    field.value = notes.map(note => note.trim()).join("\n\n");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    setMessage("Üç paragraf yazıya aktarıldı. Kaydetmeden önce okuyup düzenleyebilirsiniz.");
    field.focus();
  }

  return <div ref={panel} className="space-y-3 rounded-xl border border-cyan-200 bg-cyan-50 p-5">
    <h2 className="font-bold text-slate-900">Arama sonucu önizlemesi</h2>
    <p className="text-sm text-slate-700">Boş kalan başlık ve açıklama alanları sayfa gösterilirken tamamlanır. Gelişmiş alanlara yazdığınız metinler önceliklidir.</p>
    <div className="rounded-lg bg-white p-4">
      <strong className="text-blue-800">{preview.title || "Başlık girin"}</strong>
      <p className="text-sm text-slate-700">{preview.description || "Özet burada görünecek."}</p>
      <p className="mt-2 text-xs text-slate-500">{preview.note}</p>
    </div>
    <div className="break-words text-sm" aria-live="polite">
      <p>{check.path}</p><p>{check.notes}</p>
      <strong className="text-red-700">{check.warning}</strong>{" "}
      {check.href && <a href={check.href} className="font-bold underline">Kayda git</a>}
    </div>
    {blog && <details>
      <summary className="cursor-pointer font-semibold">Üç kısa notla yazı oluştur</summary>
      {["Müşterinin sorusu neydi? İlk cümlede doğrudan yanıtlayın.", "Hangi seçenekleri karşılaştırdınız ve neye göre karar verdiniz?", "Sonucu nasıl kontrol ettiniz? Okuyucu neyi ölçebilir?"].map((question,i) =>
        <label key={question} className="mt-3 block text-sm">{question}
          <textarea className="mt-1 block w-full rounded border p-2" value={notes[i]} onChange={e => setNotes(notes.map((v,k) => i === k ? e.target.value : v))} />
        </label>)}
      <button className="mt-3 rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50" type="button" disabled={notes.some(v => !v.trim())} onClick={compose}>Yazı alanına aktar</button>
      <p role="status">{message}</p>
    </details>}
  </div>;
}
