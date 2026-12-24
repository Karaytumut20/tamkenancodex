"use client";

import { useEffect, useState } from "react";

export function SlowNavigation({ href }: { href?: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);
  if (!slow) return null;
  return (
    <button
      type="button"
      onClick={() => href ? window.location.assign(href) : window.location.reload()}
      className="pointer-events-auto rounded-md bg-white px-3 py-2 text-sm font-semibold text-cyan-900 shadow"
    >
      Uzun sürdü. Sayfayı yeniden aç
    </button>
  );
}
