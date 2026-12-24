"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function GoogleTag({ ids }: { ids: string[] }) {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const primaryId = ids[0];

  useEffect(() => {
    const previous = previousPath.current;
    previousPath.current = pathname;
    if (!primaryId || pathname === previous || pathname.startsWith("/admin")) {
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function gtag(...args: unknown[]) {
      window.dataLayer.push(args);
    };
    window.gtag("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, primaryId]);

  useEffect(() => {
    if (!primaryId || pathname.startsWith("/admin")) return;
    function contact(event: MouseEvent) {
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor) return;
      const method = anchor.protocol === "tel:" ? "phone" :
        ["wa.me", "api.whatsapp.com"].includes(anchor.hostname) ||
        (anchor.origin === location.origin && anchor.pathname === "/whatsapp") ? "whatsapp" : null;
      if (anchor.dataset.quote === "true" || (anchor.origin === location.origin && anchor.pathname === "/kendi-sistemini-tasarla")) {
        window.gtag?.("event","quote_click",{page_path:pathname});
      }
      if (method) window.gtag?.("event", "contact_click", { method, page_path: pathname });
    }
    document.addEventListener("click", contact, true);
    return () => document.removeEventListener("click", contact, true);
  }, [pathname, primaryId]);

  if (!primaryId || pathname.startsWith("/admin")) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`}
        strategy="afterInteractive"
      />
      <Script id="primesec-google-tag" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = window.gtag || gtag;
          gtag('js', new Date());
          ${ids.map((id) => `gtag('config', '${id}');`).join("\n          ")}
        `}
      </Script>
    </>
  );
}
