import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-600/10 bg-marfil-200/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <p className="font-serif text-lg font-semibold text-brand-700">Florece</p>
          <p className="mt-2 text-sm text-carbon-600">
            Tus fortalezas, en práctica. Cinco minutos hoy, una fortaleza para siempre.
          </p>
          <p className="mt-3 text-xs text-carbon-500">
            Florece no es un diagnóstico ni sustituye atención profesional.
          </p>
        </div>
        <nav aria-label="Enlaces del sitio" className="grid grid-cols-2 gap-2 text-sm">
          <Link href="/" className="rounded px-1 py-1 text-carbon-700 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            Inicio
          </Link>
          <Link href="/login" className="rounded px-1 py-1 text-carbon-700 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            Iniciar sesión
          </Link>
          <Link href="/register" className="rounded px-1 py-1 text-carbon-700 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            Crear cuenta
          </Link>
          <Link href="/profesional" className="rounded px-1 py-1 text-carbon-700 hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            Profesionales
          </Link>
        </nav>
      </div>
      <div className="border-t border-brand-600/10 px-4 py-4 text-center text-xs text-carbon-500">
        © {new Date().getFullYear()} Florece. Hecho con calma y rigor.
      </div>
    </footer>
  );
}
