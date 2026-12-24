"use client";

import { usePathname } from "next/navigation";

export function AdminLayoutStyles() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (!isAdmin) return null;

  return (
    <style dangerouslySetInnerHTML={{ __html: `
      body {
        padding-top: 0 !important;
        background-color: #f8fafc !important;
      }
      input[type="number"] {
        -moz-appearance: textfield;
        appearance: textfield;
      }
      input[type="number"]::-webkit-inner-spin-button,
      input[type="number"]::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
    ` }} />
  );
}
