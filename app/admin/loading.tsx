import { SlowNavigation } from "@/components/admin/SlowNavigation";

export default function AdminLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Sayfa yükleniyor">
      <div className="flex items-center gap-3 text-lg font-bold text-cyan-900">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-200 border-t-cyan-700" />
        Sayfa yükleniyor…
      </div>
      <SlowNavigation />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-7 animate-pulse rounded-lg bg-slate-200" />)}
    </div>
  );
}
