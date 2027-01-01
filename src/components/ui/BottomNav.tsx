"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAV_ITEMS, NavIcon } from "@/components/ui/nav-icons";
import type { NavItem } from "@/components/ui/nav-icons";

export default function BottomNav({
  items = APP_NAV_ITEMS,
  label = "Navegación de la aplicación",
}: {
  items?: NavItem[];
  label?: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-600/15 bg-marfil-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 px-2 py-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600 ${
                  active ? "text-brand-700" : "text-carbon-500 hover:text-carbon-800"
                }`}
              >
                <NavIcon name={item.icon} className="h-5 w-5" />
                <span>{item.label}</span>
                {active && <span className="sr-only">(página actual)</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
