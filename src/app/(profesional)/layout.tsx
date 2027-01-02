import Link from "next/link";
import SideNav from "@/components/ui/SideNav";
import type { NavItem } from "@/components/ui/nav-icons";
import ThemeToggle from "@/components/ui/ThemeToggle";

const professionalItems: NavItem[] = [
  { href: "/profesional", label: "Panel", icon: "dashboard" },
  { href: "/profesional#clientes", label: "Clientes", icon: "users" },
  { href: "/profesional#asignaciones", label: "Asignaciones", icon: "clipboard" },
  { href: "/profesional#notas", label: "Notas", icon: "book" },
];

export default function ProfessionalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen bg-marfil-100 font-sans text-carbon-800">
      <SideNav
        heading="Florece Profesional"
        items={professionalItems}
        label="Navegación del panel profesional"
        showThemeToggle={false}
        footer={
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-brand px-3 text-sm font-medium text-carbon-600 hover:bg-carbon-800/5 hover:text-carbon-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            Volver al inicio
          </Link>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-600/10 bg-marfil-50 px-4 py-3">
          <span className="font-serif text-lg font-semibold text-brand-700 md:hidden">
            Florece Profesional
          </span>
          <nav aria-label="Navegación del panel profesional (móvil)" className="flex gap-1 overflow-x-auto md:hidden">
            {professionalItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-brand px-3 py-2 text-sm font-medium text-carbon-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800 md:inline-flex">
              B2B · Profesionales
            </span>
            <ThemeToggle />
          </div>
        </div>
        <main id="contenido" className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
