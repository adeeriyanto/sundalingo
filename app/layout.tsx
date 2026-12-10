import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SundaLingo | Diajar Basa Sunda", description: "Belajar Bahasa Sunda Priangan secara bertahap, gratis, dan menyenangkan." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}