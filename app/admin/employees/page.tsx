import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProtectedAdminPage } from "@/components/admin/ProtectedAdminPage";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { EmployeesClient } from "./EmployeesClient";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const supabase = await createSupabaseServerClient();

  const [staff, visits, orders] = await Promise.all([
    supabase
    .from("employees")
    .select("*")
    .is("deleted_at", null)
    .order("full_name", { ascending: true }),
    supabase
    .from("appointments")
    .select("*, customer:customer_id(name)")
    .is("deleted_at", null)
    .order("appointment_date", { ascending: false }),
    supabase
    .from("service_orders")
    .select("appointment_id,status,labor_hours,grand_total,labor_cost,employee_cost")
    .is("deleted_at", null),
  ]);
  if (staff.error || visits.error || orders.error) throw new Error("Personel verileri yüklenemedi.");
  const employees = staff.data ?? [];
  const appointments = visits.data ?? [];
  const serviceOrders = orders.data ?? [];

  // Compute stats and attach appointments to each employee
  const employeesWithStats = employees.map((emp: any) => {
    // Filter appointments assigned to this employee (either primary or assistant)
    const empApps = (appointments || []).filter(
      (a: any) => a.employee_id === emp.id || a.assistant_employee_id === emp.id
    );

    const appIds = new Set(empApps.map((a: any) => a.id));

    // Filter service orders related to this employee's appointments
    const empOrders = (serviceOrders || []).filter(
      (o: any) => o.appointment_id && appIds.has(o.appointment_id)
    );

    const completed = empOrders.filter((o: any) => o.status === "Tamamlandı");
    const cancelled = empOrders.filter((o: any) => o.status === "İptal Edildi");

    const completedCount = completed.length;
    const cancelledCount = cancelled.length;
    let workHours = 0;
    let ciro = 0;
    let cost = 0;

    completed.forEach((o: any) => {
      workHours += Number(o.labor_hours || 0);
      ciro += Number(o.grand_total || 0);
      cost += Number(o.labor_cost || 0) + Number(o.employee_cost || 0);
    });

    return {
      ...emp,
      appointments: empApps,
      stats: {
        completedCount,
        cancelledCount,
        workHours,
        ciro,
        cost,
      },
    };
  });

  return (
    <ProtectedAdminPage>
      <AdminPageHeader
        title="👥 Personel & Usta Takibi"
        description="Teknik ekibinizin çalışma planlarını, atanan işleri ve performans metriklerini yönetin."
      />
      <EmployeesClient employees={employeesWithStats} />
    </ProtectedAdminPage>
  );
}
