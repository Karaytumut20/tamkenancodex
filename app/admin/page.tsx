import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Users,
  Wrench,
  AlertTriangle,
  Clock,
  UserPlus,
  History,
  MessageCircle,
  Package,
  CheckCircle2,
  DollarSign
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { AdminTable } from "@/components/admin/AdminTable";
import { ProtectedAdminPage } from "@/components/admin/ProtectedAdminPage";
import { getLatestLeads } from "@/lib/admin/data";
import { getServiceDashboardStats } from "@/lib/admin/service-system";
import { adminResources } from "@/lib/admin/resources";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TodayProgramList, UpcomingAppointmentsList, DelayedJobsList } from "@/components/admin/dashboard/DashboardAppointmentsList";
import { DashboardStocksList } from "@/components/admin/dashboard/DashboardStocksList";
import { DashboardCustomersList } from "@/components/admin/dashboard/DashboardCustomersList";
import { FinancialOverview } from "@/components/admin/FinancialOverview";
import { isCriticalStock } from "@/lib/admin/stock";
import { toTurkeyDateKey } from "@/lib/admin/calendar-date";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();

  const todayStr = toTurkeyDateKey();
  const [latestLeads, serviceStats, upcomingResult, todayResult, delayedResult, recCustomersResult, logsResult, custsResult, empsResult, paymentRowsResult] = await Promise.all([
    getLatestLeads(),
    getServiceDashboardStats(),
    supabase
      .from("appointments")
      .select("id, appointment_date, start_time, service_type, priority, status, customer:customer_id(name)")
      .gt("appointment_date", todayStr)
      .is("deleted_at", null)
      .order("appointment_date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(5),
    supabase
      .from("appointments")
      .select("id, appointment_date, start_time, end_time, service_type, status, priority, customer:customer_id(name)")
      .eq("appointment_date", todayStr)
      .is("deleted_at", null)
      .order("start_time", { ascending: true }),
    supabase
      .from("appointments")
      .select("id, appointment_date, start_time, service_type, status, customer:customer_id(name)")
      .lt("appointment_date", todayStr)
      .is("deleted_at", null)
      .neq("status", "İşlem Tamamlandı")
      .neq("status", "İptal Edildi")
      .neq("status", "Tahsilat Bekleniyor")
      .order("appointment_date", { ascending: true }),
    supabase
      .from("customers")
      .select("id, name, phone, type, created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("activity_logs")
      .select("id, user_fullname, action_type, target_table, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("customers").select("id, name, phone, address, city, district").is("deleted_at", null).order("name"),
    supabase.from("employees").select("id, full_name").eq("is_active", true).order("full_name"),
    supabase
      .from("payments")
      .select("service_order_id, payment_date, amount, currency")
      .order("payment_date", { ascending: false })
      .limit(5000),
  ]);
  const failed = [upcomingResult, todayResult, delayedResult, recCustomersResult, logsResult, custsResult, empsResult, paymentRowsResult].find(result => result.error);
  if (failed?.error) throw new Error("Panel verileri yüklenemedi.");
  const upcomingAppointments = upcomingResult.data ?? [];
  const todayProgram = todayResult.data ?? [];
  const delayedJobs = delayedResult.data ?? [];
  const recentCustomers = recCustomersResult.data ?? [];
  const recentLogs = logsResult.data ?? [];
  const allCustomers = custsResult.data ?? [];
  const allEmployees = empsResult.data ?? [];
  const unpaidOrders = serviceStats.orders;
  const financialOrders = unpaidOrders;
  const financialPayments = paymentRowsResult.data ?? [];
  const lowStockAlerts = serviceStats.materials.filter(m => isCriticalStock(m.stock_quantity)).slice(0, 5);
  let unpaidCustomers: any[] = [];
  if (unpaidOrders) {
    // Aggregate unpaid by customer to get top debtor customers (Consolidated in TRY)
    const debtorsMap: { [key: string]: any } = {};
    unpaidOrders.forEach((o) => {
      const remaining = Number(o.grand_total) - Number(o.paid_amount);
      const currency = o.labor_price_currency || 'TRY';
      const remainingTRY = currency === 'USD' ? remaining * serviceStats.usdTryRate : remaining;

      if (remainingTRY > 0.01 && o.customer) {
        const cust = (Array.isArray(o.customer) ? o.customer[0] : o.customer) as any;
        if (cust && cust.id) {
          const cid = cust.id;
          if (!debtorsMap[cid]) {
            debtorsMap[cid] = {
              name: cust.name,
              phone: cust.phone,
              remaining: 0,
            };
          }
          debtorsMap[cid].remaining += remainingTRY;
        }
      }
    });
    unpaidCustomers = Object.values(debtorsMap)
      .sort((a, b) => b.remaining - a.remaining)
      .slice(0, 5);
  }

  const actions = [
    {
      href: "/admin/calendar",
      title: "🗓️ Takvim & Planlama",
      desc: "Günlük, haftalık ve aylık randevuları planlayın",
      bg: "bg-cyan-50 border-cyan-200 text-cyan-900 hover:bg-cyan-100",
    },
    {
      href: "/admin/service-orders",
      title: "🔧 Servis & İş Emirleri",
      desc: "Malzeme düşüşü, maliyet ve iş emirlerini yönetin",
      bg: "bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100",
    },
    {
      href: "/admin/customers",
      title: "👥 Müşteri Yönetimi",
      desc: "Bireysel ve kurumsal detaylı müşteri rehberi",
      bg: "bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100",
    },
    {
      href: "/admin/stocks",
      title: "📦 Stok & Malzemeler",
      desc: "Seri no, min stok seviyeleri ve malzeme deposu",
      bg: "bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100",
    },
    {
      href: "/admin/employees",
      title: "👤 Personel Takibi",
      desc: "Çalışma saatleri ve ciro performans raporları",
      bg: "bg-blue-50 border-blue-200 text-blue-900 hover:bg-blue-100",
    },
    {
      href: "/admin/reports",
      title: "📊 Finansal Raporlar",
      desc: "Gelir-gider, net kâr ve Excel/PDF raporlar",
      bg: "bg-rose-50 border-rose-200 text-rose-900 hover:bg-rose-100",
    },
  ];

  return (
    <ProtectedAdminPage>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <section className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-2xl p-6 text-white shadow-md">
          <h2 className="text-2xl font-black md:text-3xl">Hoş Geldiniz! 👋</h2>
          <p className="mt-2 text-base font-medium text-cyan-100">
            Müşteri, randevu, servis ve stok süreçlerinizi tek bir panelden yönetin.
          </p>
        </section>

        {/* Quick Stats Grid */}
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-white border-2 border-slate-200 p-4 text-center shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase">Bugün Randevu</p>
            <p className="text-2xl font-black text-cyan-600 mt-1">{serviceStats.todayAppointments}</p>
          </div>
          <div className="rounded-xl bg-white border-2 border-slate-200 p-4 text-center shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase">Yarın Randevu</p>
            <p className="text-2xl font-black text-blue-600 mt-1">{serviceStats.tomorrowAppointments}</p>
          </div>
          <div className="rounded-xl bg-white border-2 border-slate-200 p-4 text-center shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase">Haftalık Biten</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{serviceStats.weeklyCompleted}</p>
          </div>
          <div className="rounded-xl bg-white border-2 border-slate-200 p-4 text-center shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase">Toplam İş Emri</p>
            <p className="text-2xl font-black text-amber-500 mt-1">{serviceStats.totalOrders}</p>
          </div>
          <div className="rounded-xl bg-white border-2 border-slate-200 p-4 text-center shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase">Tahsilat Bekleyen</p>
            <p className="text-2xl font-black text-rose-500 mt-1">{serviceStats.collectionPending}</p>
          </div>
          <div className="rounded-xl bg-white border-2 border-slate-200 p-4 text-center shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase">Toplam Müşteri</p>
            <p className="text-2xl font-black text-slate-800 mt-1">{serviceStats.totalCustomers}</p>
          </div>
        </div>

        <FinancialOverview
          orders={financialOrders}
          payments={financialPayments}
          usdTryRate={serviceStats.usdTryRate}
        />

        {/* Low Stock Banner Alert */}
        {serviceStats.lowStockCount > 0 && (
          <div className="flex items-center gap-3 rounded-xl border-2 border-amber-200 bg-amber-50 p-4 text-amber-800">
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600 animate-bounce" />
            <div className="min-w-0 flex-1">
              <p className="font-extrabold text-sm sm:text-base">Kritik Stok Uyarısı!</p>
              <p className="text-xs font-medium mt-0.5 truncate">
                Deponuzda limitlerin altına düşmüş <span className="font-black text-amber-900">{serviceStats.lowStockCount} farklı malzeme</span> bulunuyor.
              </p>
            </div>
            <Link prefetch={false}
              href="/admin/stocks"
              className="ml-auto inline-flex h-9 items-center justify-center rounded-lg bg-amber-600 px-4 text-xs font-bold text-white hover:bg-amber-700 transition-colors shrink-0"
            >
              Stokları Gör
            </Link>
          </div>
        )}

        {/* Action Grid */}
        <section>
          <h3 className="text-lg font-black text-slate-800 mb-3">🛠️ Servis ve Randevu İşlemleri</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {actions.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className={`flex items-center justify-between rounded-2xl border-2 p-5 shadow-sm transition-all hover:scale-[1.01] ${a.bg}`}
              >
                <div>
                  <span className="text-lg font-black">{a.title}</span>
                  <span className="block text-sm font-medium mt-1 opacity-80">{a.desc}</span>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* Double Column Program Panels */}
        <div className="grid gap-6 md:grid-cols-2">
          <TodayProgramList todayProgram={todayProgram} customers={allCustomers} employees={allEmployees} />
          <UpcomingAppointmentsList upcomingAppointments={upcomingAppointments} customers={allCustomers} employees={allEmployees} />
        </div>

        {/* Double Column Alerts Panels */}
        <div className="grid gap-6 md:grid-cols-2">
          <DelayedJobsList delayedJobs={delayedJobs} customers={allCustomers} employees={allEmployees} />
          <DashboardStocksList lowStockAlerts={lowStockAlerts} />
        </div>

        {/* Double Column Customer/Debtors Panels */}
        <div className="grid gap-6 md:grid-cols-2">
          <DashboardCustomersList recentCustomers={recentCustomers} unpaidCustomers={unpaidCustomers} />
        </div>

        {/* 7. Son Yapılan İşlemler (Activity Logs) */}
        <section className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <History className="h-5 w-5 text-cyan-600" /> Son Yapılan Değişiklikler (Sistem Günlüğü)
            </h3>
          </div>

          {recentLogs.length === 0 ? (
            <div className="py-8 text-center text-sm font-semibold text-slate-400">
              Herhangi bir işlem geçmişi kaydı bulunmuyor.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 text-xs sm:text-sm">
              {recentLogs.map((log) => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[10px] uppercase">
                      {log.action_type === 'INSERT' ? 'Yeni' : log.action_type === 'DELETE' ? 'Silme' : 'Güncelleme'}
                    </span>
                    <p className="font-semibold text-slate-600">
                      <span className="font-extrabold text-slate-800">{log.user_fullname}</span>,{" "}
                      <span className="font-extrabold text-slate-800 uppercase">{log.target_table}</span> tablosunu güncelledi.
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 text-right">
                    {new Date(log.created_at).toLocaleString("tr-TR")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Existing Latest leads (Web Mesajları) */}
        <section className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-cyan-600" /> Son Gelen Web İletişim Mesajları
            </h3>
            <Link prefetch={false} href="/admin/leads" className="text-xs font-black text-cyan-600 hover:text-cyan-700">Tüm Mesajlar →</Link>
          </div>
          <AdminTable
            resource={{ ...adminResources.leads, canCreate: false, canEdit: true, canDelete: false }}
            rows={latestLeads}
          />
        </section>
      </div>
    </ProtectedAdminPage>
  );
}
