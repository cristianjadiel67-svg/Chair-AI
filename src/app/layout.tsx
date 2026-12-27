import "./globals.css";
import type { ReactNode } from "react";
export const metadata = { title: "PolyNext" };
export const viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover" as const, themeColor: "#070709" };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
