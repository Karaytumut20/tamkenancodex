import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { ProtectedAdminPage } from "@/components/admin/ProtectedAdminPage";
import { getSeoOverview, getSeoScore } from "@/lib/admin/data";

function statusLabel(ok: boolean, warnText = "Eksik") {
  return (
    <span className={ok ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-black text-emerald-700" : "rounded-full bg-red-50 px-2.5 py-1 text-xs font-black text-red-700"}>
      {ok ? "OK" : warnText}
    </span>
  );
}

export default async function SeoPage({searchParams}:{searchParams:Promise<{page?:string;q?:string}>}) {
  const {page,q=""} = await searchParams;
  const all = (await getSeoOverview()).filter(r=>[r.title,r.path,r.type].join(" ").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr")));
  const pages = Math.max(1,Math.ceil(all.length/40));
  const current = Math.min(pages,Math.max(1,parseInt(page||"1",10)||1));
  const rows = all.slice((current-1)*40,current*40);
  const href = (n:number)=>"/admin/seo?q="+encodeURIComponent(q)+"&page="+n;

  return (
    <ProtectedAdminPage roles={["super_admin", "editor"]}>
      <AdminPageHeader
        title="SEO merkezi"
        description="Başlık ve açıklamayı görmek için sayfa adresinin altındaki ayrıntıyı açın. Puan içerik kontrolü içindir, sıralamayı ölçmez."
        action={
          <Link prefetch={false} href="/admin/seo-settings/new" className="inline-flex h-11 items-center rounded-lg primesec-navy-action px-5 text-sm font-extrabold text-white">
            Yeni SEO ayarı
          </Link>
        }
      />

      <form className="mb-4 flex flex-wrap items-center gap-3">
        <input className="rounded border p-2" name="q" placeholder="Ad, adres, XML veya manuel" defaultValue={q}/>
        <button className="rounded bg-cyan-700 p-2 text-white">Ara</button>
        {current>1 && <Link prefetch={false} href={href(current-1)}>Önceki</Link>}
        {current} / {pages} · {all.length} kayıt
        {current<pages && <Link prefetch={false} href={href(current+1)}>Sonraki</Link>}
      </form>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-extrabold uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Kayıt</th>
                <th className="px-4 py-3">URL</th>
                <th className="px-4 py-3">SEO başlığı</th>
                <th className="px-4 py-3">Açıklama</th>
                <th className="px-4 py-3">Alt metin</th>
                <th className="px-4 py-3">Dizin</th>
                <th className="px-4 py-3">Puan</th>
                <th className="px-4 py-3">Güncelleme</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-14 text-center">
                    <p className="text-base font-black text-ink">SEO kaydı bulunamadı</p>
                    <p className="mt-2 text-sm text-ink-muted">Görüntülenecek kayıt yok.</p>
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const score = getSeoScore(row);
                  const titleLength = row.meta_title?.trim().length ?? 0;
                  const descriptionLength = row.meta_description?.trim().length ?? 0;
                  const alt = row.alt_text ?? row.image_alt ?? row.cover_image_alt;
                  return (
                    <tr key={`${row.type}-${row.id}`} className="hover:bg-slate-50">
                      <td className="max-w-[260px] px-4 py-3">
                        <p className="truncate font-black">{row.title}</p>
                        <p className="mt-1 text-xs font-bold text-ink-muted">{row.type}</p>
                      </td>
                      <td className="min-w-[220px] max-w-[320px] break-words px-4 py-3 font-medium">
                        {row.path}
                        <details className="mt-2 text-xs">
                          <summary className="cursor-pointer text-cyan-700">Başlık ve açıklama</summary>
                          <strong>{row.meta_title}</strong><p>{row.meta_description}</p>
                        </details>
                      </td>
                      <td title={row.meta_title || ""} className="px-4 py-3">{statusLabel(titleLength >= 50 && titleLength <= 60, titleLength ? `${titleLength} karakter` : "Eksik")}</td>
                      <td title={row.meta_description || ""} className="px-4 py-3">{statusLabel(descriptionLength >= 140 && descriptionLength <= 160, descriptionLength ? `${descriptionLength} karakter` : "Eksik")}</td>
                      <td className="px-4 py-3">{statusLabel(Boolean(alt?.trim()), "Eksik")}</td>
                      <td className="px-4 py-3">{row.robots_index === "noindex" ? statusLabel(false, "noindex") : statusLabel(true)}</td>
                      <td className="px-4 py-3">
                        <span className={score >= 80 ? "font-black text-emerald-700" : score >= 50 ? "font-black text-amber-700" : "font-black text-red-700"}>{score}%</span>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{row.updated_at ? new Date(row.updated_at).toLocaleDateString("tr-TR") : "-"}</td>
                      <td className="px-4 py-3 text-right">
                        <Link prefetch={false} href={row.editPath} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-black text-ink hover:border-primary-400">
                          Düzenle
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </ProtectedAdminPage>
  );
}
