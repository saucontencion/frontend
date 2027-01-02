"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAV_ITEMS, NavIcon } from "@/components/ui/nav-icons";
import type { NavItem } from "@/components/ui/nav-icons";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function SideNav({
  heading = "Florece",
  items = APP_NAV_ITEMS,
  label = "Navegación principal",
  footer,
  showThemeToggle = true,
}: {
  heading?: string;
  items?: NavItem[];
  label?: string;
  footer?: React.ReactNode;
  showThemeToggle?: boolean;
}) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-brand-600/10 bg-marfil-50 md:block">
      <div className="sticky top-0 flex min-h-screen flex-col p-4">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-brand px-2 py-1 font-serif text-xl font-semibold text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-terracota-500" aria-hidden="true" />
          {heading}
        </Link>
        <nav aria-label={label} className="flex-1">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-brand px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${
                      active
                        ? "bg-brand-50 text-brand-800"
                        : "text-carbon-600 hover:bg-carbon-800/5 hover:text-carbon-900"
                    }`}
                  >
                    <NavIcon name={item.icon} className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {showThemeToggle && (
          <div className="mt-4 flex justify-start border-t border-brand-600/10 pt-4">
            <ThemeToggle />
          </div>
        )}
        {footer && <div className="mt-4 border-t border-brand-600/10 pt-4">{footer}</div>}
      </div>
    </aside>
  );
}
