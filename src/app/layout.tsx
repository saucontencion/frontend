import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import SessionAuthProvider from "@/providers/SessionAuthProvider";
import ThemeMProvider from "./../providers/theme-mode";
import Navbar from "@/components/NavBar";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mi App Fullstack - Chat & Auth",
  description: "Aplicación moderna con WebRTC, WebSockets, NextAuth y NestJS",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <SessionAuthProvider>
          <ThemeMProvider>
            <Navbar />
            <main style={{ paddingTop: "90px", minHeight: "100vh", paddingBottom: "4rem" }}>
              {children}
            </main>
          </ThemeMProvider>
        </SessionAuthProvider>
      </body>
    </html>
  );
}
