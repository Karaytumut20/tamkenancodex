"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="mx-auto max-w-xl space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold">Sayfa yüklenemedi</h2>
      <p>Bağlantınızı kontrol edip tekrar deneyin. Sorun sürerse sayfayı yenileyin.</p>
      <div className="flex flex-wrap gap-3">
        <button onClick={reset} className="rounded-lg bg-cyan-800 px-4 py-3 font-bold text-white">Tekrar dene</button>
        <button onClick={() => window.location.reload()} className="rounded-lg border px-4 py-3">Yenile</button>
      </div>
    </section>
  );
}
