"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonClasses } from "@/components/ui/button-styles";
import ThemeToggle from "@/components/ui/ThemeToggle";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/profesional", label: "Profesionales" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-brand-600/10 bg-marfil-100/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-brand font-serif text-xl font-semibold text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-terracota-500" aria-hidden="true" />
          Florece
        </Link>

        <nav aria-label="Navegación principal" className="flex items-center gap-1">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className="rounded-brand px-3 py-2 text-sm font-medium text-carbon-700 hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
            Iniciar sesión
          </Link>
          <Link href="/register" className={buttonClasses({ variant: "primary", size: "sm" })}>
            Crear cuenta
          </Link>
        </div>
      </div>
    </header>
  );
}
