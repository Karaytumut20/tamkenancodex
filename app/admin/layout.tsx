import { Suspense } from "react";
import { DollarSign } from "lucide-react";
import { AdminLayoutStyles } from "@/components/layout/AdminLayoutStyles";
import type { Metadata } from "next";
import { AdminLayoutClient } from "@/components/admin/AdminLayoutClient";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getUsdTryRate } from "@/lib/admin/exchange-rate";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  icons: { icon: "/images/favicon.ico", apple: "/images/apple-touch-icon.png" },
  manifest: "/images/admin.webmanifest",
  title: {
    default: "PrimeSec Yönetim Paneli",
    template: "%s | PrimeSec Admin",
  },
  appleWebApp: {
    capable: true,
    title: "PrimeSec Admin",
    statusBarStyle: "black-translucent",
  },
};

async function RateBadge() {
  const usdTryRate = await getUsdTryRate();
  return (
    <div
      className="flex h-10 items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 text-xs font-black text-amber-900 sm:px-3"
      title={usdTryRate ? `TCMB satış kuru · ${usdTryRate.date}` : "Güncel TCMB kuru alınamadı"}
    >
      <DollarSign className="h-4 w-4 text-amber-600" />
      {usdTryRate ? (
        <>
          <span>1 USD = ₺{usdTryRate.rate.toLocaleString("tr-TR", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}</span>
          <span className="hidden text-[10px] text-amber-700 xl:inline">TCMB · {usdTryRate.date}</span>
        </>
      ) : (
        <span>USD kuru alınamadı</span>
      )}
    </div>
  );
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();

  return (
    <AdminLayoutClient profile={admin?.profile ?? null} rateBadge={admin ? <Suspense fallback={<span className="text-xs">Kur yükleniyor…</span>}><RateBadge /></Suspense> : null}>
      <AdminLayoutStyles />
      {children}
    </AdminLayoutClient>
  );
}
