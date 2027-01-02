import { CheckCircle2 } from "lucide-react";

// Componente de humo: verifica que Tailwind + Lucide compilan sin interferir
// con Bootstrap ni con los estilos globales existentes.
export default function TailwindProbe() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-brand-600/15 bg-marfil-50/80 p-6 shadow-sm">
      <div className="flex items-center gap-3 text-brand-600">
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        <span className="text-sm font-semibold">Tailwind + Lucide listos</span>
      </div>
    </div>
  );
}
