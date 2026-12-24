"use client";

import { usePathname } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import type { AdminProfile } from "@/lib/admin/auth";

export function AdminLayoutClient({
  children,
  profile,
  rateBadge,
}: {
  children: React.ReactNode;
  profile: AdminProfile | null;
  rateBadge: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/admin/login" || !profile) return children;
  return <AdminShell profile={profile} rateBadge={rateBadge}>{children}</AdminShell>;
}
