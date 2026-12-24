"use client";

import { useState } from "react";
import Link from "next/link";

const recordingFields = [
  ["Kamera adedi", 4], ["Kamera başına ortalama Mbit/sn", 2],
  ["Kullanılabilir disk alanı (TB)", 2], ["Hedef gün", 30],
] as const;
const costFields = [
  ["Kamera adedi", 4], ["Tek kamera (TL)", 0], ["Kayıt cihazı ve diskler (TL)", 0],
  ["Toplam kablo (m)", 0], ["Kablo metre fiyatı (TL)", 0], ["Montaj ve diğer giderler (TL)", 0],
] as const;
const format = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });

export function PlanningTool({ cost = false }: { cost?: boolean }) {
  const fields = cost ? costFields : recordingFields;
  const [values, setValues] = useState(() => fields.map(([, value]) => String(value)));
  const numbers = values.map(value => Number(value.replace(",", ".")));
  const ok = numbers.every((n, i) => /^\d+([.,]\d+)?$/.test(values[i]) && Number.isFinite(n) &&
    n >= (cost && i > 0 ? 0 : 0.001) && n <= 1e9 && (i !== 0 || Number.isInteger(n)));
  const [count, priceOrRate, fixedOrSpace, lengthOrDays, meter, labor] = numbers;
  const daily = count * priceOrRate * 10.8;
  const total = cost ? count * priceOrRate + fixedOrSpace + lengthOrDays * meter + labor : 0;
  return <section className="mb-8 rounded-3xl border border-cyan-200 bg-slate-50 p-5 md:p-8">
    <h2 className="text-2xl font-bold text-ink">{cost ? "Kurulum bütçenizi hesaplayın" : "Kamera kayıt süresi hesaplama"}</h2>
    <p className="my-3 text-sm text-ink-muted">{cost ? "Teklifinizdeki birim tutarları aynı vergi esasıyla girin. Dahil olan kalemleri ikinci kez eklemeyin." : "Kesintisiz kayıt için tahmin yapın. Veri hızını kayıt cihazından kontrol edin. 1 TB = 1.000 GB."}</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(([label], i) => <label className="text-sm font-semibold" key={label}>{label}
        <input className="mt-1 block w-full rounded-xl border bg-white p-3 text-base" inputMode={i ? "decimal" : "numeric"} value={values[i]}
          onChange={event => setValues(values.map((v,j) => i === j ? event.target.value : v))} />
      </label>)}
    </div>
    <output aria-live="polite" className="my-5 block rounded-xl bg-slate-900 p-5 text-lg font-bold text-white">
      {!ok ? "Kamera adedini tam sayı girin ve diğer değerleri kontrol edin." : cost ?
        (total ? "Girilen kalemlerin toplamı " + format(total) + " TL" : "Hesaplama için teklif tutarlarını girin.") :
        <>Günlük {format(daily)} GB · Yaklaşık {format(fixedOrSpace * 1000 / daily)} gün ({format(fixedOrSpace * 24000 / daily)} saat)<br />{format(lengthOrDays)} gün için {format(daily * lengthOrDays / 1000)} TB ham video</>}
    </output>
    <p className="mb-4 text-sm">{cost ? "Bu toplam yalnızca girdiğiniz kalemleri içerir. PrimeSec fiyat teklifi değildir." : "Günlük GB = kamera adedi × ortalama Mbit/sn × 10,8. Ses, değişken veri hızı ve kayıt takvimi sonucu değiştirir."}</p>
    {!cost && <div className="mb-5 space-y-2 text-sm leading-6">
      <h3 className="text-lg font-bold">1 TB disk kaç gün kayıt yapar?</h3>
      <p>Her biri ortalama 2 Mbit/sn hızında kesintisiz kayıt yapan 4 kamera için 1 TB yaklaşık 11,6 gün, 2 TB ise 23,1 gün yeter. Aynı hızda 8 kamerayla 1 TB yaklaşık 5,8 gün sürer.</p>
      <p>Kayıt cihazında hız kbit/sn olarak görünüyorsa 1.000’e bölün. Örneğin 2.048 kbit/sn için yukarıdaki hız alanına 2,048 girin. Kameraların hızları farklıysa toplam hızı kamera sayısına bölerek ortalamayı bulun.</p>
    </div>}
    <Link href="/iletisim" className="inline-block rounded-xl bg-primary-700 px-5 py-3 font-bold text-white">Kurulum için teklif isteyin</Link>
  </section>;
}
