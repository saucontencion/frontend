import Link from "next/link";
import SideNav from "@/components/ui/SideNav";
import BottomNav from "@/components/ui/BottomNav";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen bg-marfil-100 font-sans text-carbon-800">
      <SideNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-brand-600/10 bg-marfil-50 px-4 py-3 md:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-brand font-serif text-lg font-semibold text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-terracota-500" aria-hidden="true" />
            Florece
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs text-carbon-500">Tu espacio</span>
            <ThemeToggle />
          </div>
        </div>
        <main id="contenido" className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
