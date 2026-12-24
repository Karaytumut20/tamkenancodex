import type { ReactNode } from "react";
import { PwaRegister } from "@/components/seo/PwaRegister";
import "./globals.css";
import "@fontsource-variable/inter";
import "@fontsource/monoton/latin-400.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <a href="#main-content" className="sr-only z-[200] rounded-md bg-white px-4 py-3 text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Ana içeriğe geç
        </a>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
