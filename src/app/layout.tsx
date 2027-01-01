import type { Metadata } from "next";
import { Geist_Mono, Inter, Lora } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import SessionAuthProvider from "@/providers/SessionAuthProvider";
import ThemeMProvider from "./../providers/theme-mode";

const interSans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});
const loraSerif = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Florece — Tus fortalezas, en práctica",
  description:
    "Plataforma de psicología positiva aplicada: evalúa, practica y mide tus fortalezas en cinco minutos al día.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${interSans.variable} ${loraSerif.variable} ${geistMono.variable}`}>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-brand focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Saltar al contenido principal
        </a>
        <SessionAuthProvider>
          <ThemeMProvider>{children}</ThemeMProvider>
        </SessionAuthProvider>
      </body>
    </html>
  );
}
