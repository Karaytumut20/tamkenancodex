"use client";

import { useState } from "react";
import { 
  User, 
  Calendar, 
  Wrench, 
  Package, 
  FileText, 
  CreditCard, 
  DollarSign, 
  FileCode, 
  FileImage,
  Plus, 
  Trash2, 
  MapPin, 
  Phone,
  Mail,
  Building,
  CheckCircle,
  AlertTriangle,
  MessageCircle,
} from "lucide-react";
import { CustomerForm } from "../CustomerForm";
import { addCustomerNote, deleteCustomer } from "../actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { customerWhatsappUrl, phoneCallUrl } from "@/lib/whatsapp";
import {
  formatElapsedSince,
  formatMaterialDate,
  getWarrantyStatus,
} from "@/lib/admin/material-warranty";

type Props = {
  customer: any;
  appointments: any[];
  serviceOrders: any[];
  materials: any[];
  payments: any[];
  notes: any[];
  files: any[];
};

const formatMoney = (value: number, currency: string = "TRY") => {
  return currency === "USD"
    ? value.toLocaleString("en-US", { style: "currency", currency: "USD" })
    : value.toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
};

export function CustomerProfileClient({
  customer,
  appointments,
  serviceOrders,
  materials,
  payments,
  notes: initialNotes,
  files,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("genel");
  const [notes, setNotes] = useState(initialNotes);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(false);

  // Financial aggregates
  const completedOrders = serviceOrders.filter(o => o.status === 'Tamamlandı');
  const draftOrders = serviceOrders.filter(o => o.status === 'Taslak'); // Acts as Quotes/Teklifler

  // TRY calculations
  const tryBilled = serviceOrders
    .filter(o => o.status !== 'İptal Edildi' && (o.labor_price_currency || 'TRY') === 'TRY')
    .reduce((sum, o) => sum + Number(o.grand_total || 0), 0);
  const tryPaid = payments
    .filter(p => (p.currency || 'TRY') === 'TRY')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const tryBalance = tryBilled - tryPaid;

  // USD calculations
  const usdBilled = serviceOrders
    .filter(o => o.status !== 'İptal Edildi' && o.labor_price_currency === 'USD')
    .reduce((sum, o) => sum + Number(o.grand_total || 0), 0);
  const usdPaid = payments
    .filter(p => p.currency === 'USD')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const usdBalance = usdBilled - usdPaid;

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setLoading(true);
    const res = await addCustomerNote(customer.id, newNote);
    if (res.success) {
      setNewNote("");
      // Refresh notes list locally
      window.location.reload();
    } else {
      alert(res.error || "Not eklenemedi.");
    }
    setLoading(false);
  };

  const handleSoftDeleteCustomer = async () => {
    if (!confirm("Bu müşteriyi silmek istediğinizden emin misiniz? (Mevcut randevu ve geçmiş kayıtlar korunacaktır)")) return;
    setLoading(true);
    const res = await deleteCustomer(customer.id);
    if (res.success) {
      alert("Müşteri başarıyla silindi (arşive alındı).");
      router.push("/admin/customers");
    } else {
      alert(res.error || "Müşteri silinemedi.");
    }
    setLoading(false);
  };

  const tabs = [
    { id: "genel", label: "Genel Bilgiler", icon: User },
    { id: "randevular", label: "Randevular", icon: Calendar },
    { id: "isler", label: "İş Emirleri", icon: Wrench },
    { id: "malzemeler", label: "Malzemeler", icon: Package },
    { id: "teklifler", label: "Teklifler", icon: FileText },
    { id: "odemeler", label: "Ödemeler", icon: CreditCard },
    { id: "borc", label: "Borç & Alacak", icon: DollarSign },
    { id: "notlar", label: "Notlar", icon: FileCode },
    { id: "dosyalar", label: "Dosyalar", icon: FileImage },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Sidebar: Navigation tabs & Quick Action buttons */}
      <div className="lg:col-span-3 space-y-4">
        {/* Profile Card */}
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 shadow-sm text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cyan-50 text-cyan-600 border border-cyan-100 mb-3">
            {customer.type === 'kurumsal' ? <Building className="h-8 w-8" /> : <User className="h-8 w-8" />}
          </div>
          <h2 className="text-lg font-black text-slate-800 leading-tight">{customer.name}</h2>
          <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">{customer.type}</p>
          <div className="mt-4 pt-3 border-t border-slate-100 text-left text-xs font-semibold text-slate-500 space-y-2">
            <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400 shrink-0" /> {customer.phone}</p>
            {customer.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400 shrink-0" /> {customer.email}</p>}
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400 shrink-0" /> {customer.district || 'İlçe belirtilmemiş'}</p>
          </div>

          {customer.phone && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={phoneCallUrl(customer.phone)} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-black text-slate-700 hover:bg-slate-100">
                <Phone className="h-4 w-4 text-emerald-600" /> Ara
              </a>
              <a href={customerWhatsappUrl(customer.phone, customer.name)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] text-xs font-black text-white hover:bg-[#20ba59]">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          )}

          <button
            onClick={handleSoftDeleteCustomer}
            disabled={loading}
            className="mt-6 w-full inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 text-xs font-black text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="h-4 w-4" /> Müşteriyi Sil
          </button>
        </div>

        {/* Tab Buttons */}
        <nav className="bg-white border-2 border-slate-200 rounded-3xl p-2 shadow-sm flex overflow-x-auto lg:flex-col gap-1 scrollbar-none">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`shrink-0 lg:shrink flex items-center gap-3 px-3 py-2.5 lg:px-4 lg:py-3 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
                  isActive 
                    ? "bg-cyan-600 text-white shadow-md" 
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content Area */}
      <div className="lg:col-span-9 bg-white border-2 border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm min-h-[450px]">
        
        {/* 1. GENEL BİLGİLER */}
        {activeTab === "genel" && (
          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Müşteri Düzenle</h3>
            <CustomerForm initialData={customer} />
          </div>
        )}

        {/* 2. RANDEVULAR */}
        {activeTab === "randevular" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xl font-black text-slate-800">Randevu Geçmişi</h3>
              <Link prefetch={false}
                href={`/admin/calendar?setup=add&customer_id=${customer.id}`}
                className="inline-flex h-9 px-4 rounded-xl bg-cyan-600 text-white text-xs font-black hover:bg-cyan-700 transition-colors items-center gap-1.5"
              >
                <Plus className="h-4 w-4" /> Randevu Planla
              </Link>
            </div>

            {appointments.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Bu müşteriye ait aktif randevu bulunmuyor.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {appointments.map((app) => (
                  <div key={app.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="font-extrabold text-slate-800 text-base">{app.service_type}</h4>
                      <p className="text-xs font-semibold text-slate-500 mt-1">
                        Tarih: {app.appointment_date} @ {app.start_time.substring(0,5)} - {app.end_time.substring(0,5)}
                      </p>
                      {app.employee && <p className="text-xs font-bold text-slate-400 mt-0.5">Usta: {app.employee.full_name}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        app.priority === 'acil' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-slate-50 text-slate-600'
                      }`}>
                        {app.priority}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. İŞ EMİRLERİ */}
        {activeTab === "isler" && (
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Tamamlanan ve Aktif İşler</h3>

            {serviceOrders.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Bu müşteriye ait iş emri bulunmuyor.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-black text-xs uppercase">
                      <th className="p-3">İş Emri No</th>
                      <th className="p-3">Hizmet Tarihi</th>
                      <th className="p-3">Genel Toplam</th>
                      <th className="p-3">Kalan Tutar</th>
                      <th className="p-3">Durum</th>
                      <th className="p-3">Detay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {serviceOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="p-3 font-extrabold text-slate-800">{o.order_number}</td>
                        <td className="p-3 text-slate-600">{o.appointment?.appointment_date || o.created_at.split('T')[0]}</td>
                        <td className="p-3 font-bold text-slate-700">
                          {formatMoney(Number(o.grand_total || 0), o.labor_price_currency)}
                        </td>
                        <td className="p-3 font-bold text-rose-600">
                          {formatMoney(Number(o.grand_total - o.paid_amount), o.labor_price_currency)}
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                            o.status === 'Tamamlandı' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <Link prefetch={false} href={`/admin/service-orders/${o.id}`} className="text-xs font-black text-cyan-600 hover:text-cyan-700">Gör →</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 4. MALZEMELER */}
        {activeTab === "malzemeler" && (
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Kullanılan Malzemeler</h3>

            {materials.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Bu müşteriye servislerde malzeme teslim edilmemiş.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-black text-xs uppercase">
                      <th className="p-3">Malzeme Adı</th>
                      <th className="p-3">Miktar</th>
                      <th className="p-3">Satın Alma Kaydı</th>
                      <th className="p-3">Satış Fiyatı</th>
                      <th className="p-3">Garanti</th>
                      <th className="p-3">İş Emri</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {materials.map((m) => {
                      const warrantyStatus = getWarrantyStatus({
                        warrantyMonths: m.warranty_months,
                        warrantyStartDate: m.warranty_start_date || m.purchase_date,
                        warrantyEndDate: m.warranty_end_date,
                      });

                      return (
                      <tr key={m.id}>
                        <td className="p-3">
                          <span className="block font-extrabold text-slate-800">{m.name}</span>
                          <span className="mt-1 block text-[10px] text-slate-400">
                            {[m.brand, m.model, m.serial_number ? `S/N: ${m.serial_number}` : null].filter(Boolean).join(" · ")}
                          </span>
                          <span className="block text-[10px] text-slate-400">Servise eklendi: {formatMaterialDate(m.created_at?.slice(0, 10))}</span>
                        </td>
                        <td className="p-3">{Number(m.quantity)} {m.unit}</td>
                        <td className="p-3">
                          <span className="block font-bold text-slate-700">{m.supplier || "Tedarikçi belirtilmedi"}</span>
                          <span className="mt-1 block text-[10px] text-slate-500">
                            {m.purchase_date
                              ? `Alış: ${formatMaterialDate(m.purchase_date)} · ${formatElapsedSince(m.purchase_date)}`
                              : "Alış tarihi belirtilmedi"}
                          </span>
                          <span className="block text-[10px] text-slate-500">
                            {Number(m.buying_price || 0).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}
                            {m.purchase_invoice_number ? ` · ${m.purchase_invoice_number}` : ""}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-700">
                          {Number(m.total_selling_price || 0).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}
                        </td>
                        <td className="p-3">
                          <span className={`inline-flex rounded-full border px-2 py-1 text-[10px] font-black ${
                            warrantyStatus.key === "active"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : warrantyStatus.key === "expired"
                                ? "border-red-200 bg-red-50 text-red-700"
                                : "border-slate-200 bg-slate-50 text-slate-600"
                          }`}>
                            {warrantyStatus.label}
                          </span>
                          {warrantyStatus.detail && (
                            <span className="mt-1 block text-[10px] font-semibold text-slate-500">{warrantyStatus.detail}</span>
                          )}
                        </td>
                        <td className="p-3">
                          <Link prefetch={false} href={`/admin/service-orders/${m.service_order_id}`} className="font-bold text-cyan-600 hover:text-cyan-700">
                            {m.service_order?.order_number || "Bilinmiyor"}
                          </Link>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 5. TEKLİFLER */}
        {activeTab === "teklifler" && (
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Hazırlanan Teklifler (Taslak İşler)</h3>

            {draftOrders.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Müşteriye ait taslak teklif bulunmuyor.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-black text-xs uppercase">
                      <th className="p-3">Teklif No</th>
                      <th className="p-3">Oluşturma Tarihi</th>
                      <th className="p-3">Tutar</th>
                      <th className="p-3">Detay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {draftOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="p-3 font-extrabold text-slate-800">{o.order_number}</td>
                        <td className="p-3 text-slate-600">{o.created_at.split('T')[0]}</td>
                        <td className="p-3 font-bold text-slate-700">
                          {formatMoney(Number(o.grand_total || 0), o.labor_price_currency)}
                        </td>
                        <td className="p-3">
                          <Link prefetch={false} href={`/admin/service-orders/${o.id}`} className="text-xs font-black text-cyan-600 hover:text-cyan-700">Düzenle / Detay →</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 6. ÖDEMELER */}
        {activeTab === "odemeler" && (
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Tahsilat Kayıtları</h3>

            {payments.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Henüz tahsilat kaydı eklenmemiş.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-black text-xs uppercase">
                      <th className="p-3">Tarih</th>
                      <th className="p-3">Tutar</th>
                      <th className="p-3">Yöntem</th>
                      <th className="p-3">Açıklama</th>
                      <th className="p-3">Tahsil Eden</th>
                      <th className="p-3">İş Emri</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 text-slate-600">{p.payment_date}</td>
                        <td className="p-3 font-black text-emerald-600">
                          {formatMoney(Number(p.amount || 0), p.currency)}
                        </td>
                        <td className="p-3 font-bold text-slate-700">{p.method}</td>
                        <td className="p-3 text-slate-500">{p.description || "-"}</td>
                        <td className="p-3 text-slate-500">{p.employee?.full_name || "-"}</td>
                        <td className="p-3 font-bold text-cyan-600">{p.service_order?.order_number || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 7. BORÇ VE ALACAK DURUMU */}
        {activeTab === "borc" && (
          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Borç & Alacak Özeti</h3>

            <div className="grid gap-6 md:grid-cols-2">
              {/* TRY Balance Block */}
              <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-slate-100">
                  <span className="text-base">🇹🇷</span> Türk Lirası (TL) Hesabı
                </h4>
                <div className="grid gap-3 grid-cols-3">
                  <div className="bg-slate-50/50 p-3 rounded-xl text-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Faturalanan</p>
                    <p className="text-sm font-black text-slate-800 mt-1">{formatMoney(tryBilled, "TRY")}</p>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl text-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Tahsil Edilen</p>
                    <p className="text-sm font-black text-emerald-600 mt-1">{formatMoney(tryPaid, "TRY")}</p>
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl text-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Kalan Bakiye</p>
                    <p className={`text-sm font-black mt-1 ${tryBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{formatMoney(tryBalance, "TRY")}</p>
                  </div>
                </div>
                {tryBalance > 0 ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                    <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 animate-pulse" />
                    <span>Müşterinin {formatMoney(tryBalance, "TRY")} açık borcu bulunmaktadır.</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                    <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>TL hesabı dengede. Açık borç bulunmamaktadır.</span>
                  </div>
                )}
              </div>

              {/* USD Balance Block */}
              <div className="rounded-3xl border-2 border-amber-200 bg-amber-50/10 p-5 shadow-sm space-y-4">
                <h4 className="text-sm font-black text-amber-800 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-amber-100">
                  <span className="text-base">🇺🇸</span> Amerikan Doları (USD) Hesabı
                </h4>
                <div className="grid gap-3 grid-cols-3">
                  <div className="bg-amber-50/20 p-3 rounded-xl text-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Faturalanan</p>
                    <p className="text-sm font-black text-slate-800 mt-1">{formatMoney(usdBilled, "USD")}</p>
                  </div>
                  <div className="bg-amber-50/20 p-3 rounded-xl text-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Tahsil Edilen</p>
                    <p className="text-sm font-black text-emerald-600 mt-1">{formatMoney(usdPaid, "USD")}</p>
                  </div>
                  <div className="bg-amber-50/20 p-3 rounded-xl text-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Kalan Bakiye</p>
                    <p className={`text-sm font-black mt-1 ${usdBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{formatMoney(usdBalance, "USD")}</p>
                  </div>
                </div>
                {usdBalance > 0 ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                    <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 animate-pulse" />
                    <span>Müşterinin {formatMoney(usdBalance, "USD")} açık borcu bulunmaktadır.</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                    <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>USD hesabı dengede. Açık borç bulunmamaktadır.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 8. NOTLAR */}
        {activeTab === "notlar" && (
          <div className="space-y-6">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Müşteri Notları</h3>

            {/* Note creation form */}
            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                required
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Müşteriye dair teknik bir not, özel detay veya açıklama yazın..."
                rows={3}
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-sm font-semibold outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-cyan-600 border-2 border-cyan-700 px-6 text-sm font-black text-white hover:bg-cyan-700 transition-colors"
              >
                {loading ? "Kaydediliyor..." : "Not Ekle"}
              </button>
            </form>

            {/* Notes List */}
            {notes.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Henüz bir not eklenmemiş.</p>
            ) : (
              <div className="space-y-4">
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 relative">
                    <p className="text-sm font-semibold text-slate-700 leading-relaxed pr-6">{n.note}</p>
                    <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-slate-400">
                      <span>Ekleyen: {n.profile?.full_name || "Yönetici"}</span>
                      <span>{new Date(n.created_at).toLocaleString("tr-TR")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 9. DOSYALAR */}
        {activeTab === "dosyalar" && (
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Dosyalar & Görseller</h3>

            {files.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-slate-400">Müşterinin iş emirlerine eklenmiş herhangi bir belge veya görsel bulunmuyor.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {files.map((file) => {
                  const isImage = file.file_path.match(/\.(jpg|jpeg|png|webp|gif)$/i);
                  return (
                    <div key={file.id} className="rounded-xl border border-slate-200 overflow-hidden shadow-sm bg-white">
                      {isImage ? (
                        <div className="relative w-full h-32 bg-slate-100">
                          <img
                            src={file.file_path}
                            alt={file.file_name}
                            className="object-cover w-full h-full"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-32 bg-slate-50 flex items-center justify-center text-slate-400">
                          <FileText className="h-10 w-10" />
                        </div>
                      )}
                      <div className="p-3">
                        <p className="font-extrabold text-xs text-slate-800 truncate" title={file.file_name}>
                          {file.file_name}
                        </p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">İş Emri: {file.service_order?.order_number}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-cyan-600 bg-cyan-50 px-1.5 py-0.5 rounded">
                            {file.file_type === 'before_photo' ? 'Öncesi Foto' : file.file_type === 'after_photo' ? 'Sonrası Foto' : 'Belge'}
                          </span>
                          <a
                            href={file.file_path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-black text-cyan-600 hover:text-cyan-700"
                          >
                            İndir
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
