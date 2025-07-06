import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import SessionAuthProvider from "@/providers/SessionAuthProvider";
import ThemeMProvider from "./../providers/theme-mode";
import Navbar from "@/componets/NavBar";
import ThemeToggleButton from "../componets/ButtonTheme";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mi App",
  description: "Descripción de mi app",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <SessionAuthProvider>
          <ThemeMProvider>
            <Navbar />
            <ThemeToggleButton/>
            {children}
          </ThemeMProvider>
        </SessionAuthProvider>
      </body>
    </html>
  );
}