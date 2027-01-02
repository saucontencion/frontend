import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Users } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Progress from "@/components/ui/Progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { buttonClasses } from "@/components/ui/button-styles";

export const metadata: Metadata = {
  title: "Panel profesional",
  description: "Panel de acompañamiento para profesionales de Florece.",
};

const clientesDemo = [
  { nombre: "Persona A", estado: "Activa", progreso: 65, ultima: "Hoy" },
  { nombre: "Persona B", estado: "En pausa", progreso: 30, ultima: "Hace 3 días" },
  { nombre: "Persona C", estado: "Activa", progreso: 82, ultima: "Ayer" },
];

export default function ProfessionalPanelPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="brand" className="mb-2">
            Panel profesional
          </Badge>
          <h1 className="font-serif text-3xl font-semibold text-carbon-900">
            Acompañamiento entre sesiones
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-carbon-600">
            Asigna, revisa y conversa con mejor información. Solo ves lo que cada
            persona autorizó.
          </p>
        </div>
        <Link href="/profesional#clientes" className={buttonClasses({ variant: "primary" })}>
          Ver clientes
        </Link>
      </header>

      <section aria-label="Resumen" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Clientes activos</CardDescription>
            <CardTitle className="text-3xl">12</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Asignaciones pendientes</CardDescription>
            <CardTitle className="text-3xl">4</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Adherencia semanal</CardDescription>
            <CardTitle className="text-3xl">78%</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section id="clientes" className="scroll-mt-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-600" aria-hidden="true" />
              <CardTitle>Clientes</CardTitle>
            </div>
            <CardDescription>Datos de ejemplo del layout B2B; sin lógica de negocio.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {clientesDemo.map((cliente) => (
              <div
                key={cliente.nombre}
                className="flex flex-col gap-3 rounded-brand border border-brand-600/10 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-carbon-900">{cliente.nombre}</p>
                    <Badge variant={cliente.estado === "Activa" ? "success" : "warning"}>
                      {cliente.estado}
                    </Badge>
                  </div>
                  <p className="text-xs text-carbon-500">Última actividad: {cliente.ultima}</p>
                </div>
                <div className="w-full sm:w-56">
                  <Progress
                    value={cliente.progreso}
                    label={`Progreso de ${cliente.nombre}`}
                    showValue
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section id="asignaciones" className="grid gap-4 scroll-mt-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Asignaciones</CardTitle>
            <CardDescription>Ejercicios y programas sugeridos para esta semana.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-carbon-600">
            Aquí se listarán las asignaciones asignadas por el profesional cuando
            exista el módulo correspondiente.
          </CardContent>
        </Card>
        <Card id="notas" className="scroll-mt-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-brand-600" aria-hidden="true" />
              <CardTitle>Notas privadas</CardTitle>
            </div>
            <CardDescription>El diario personal no se muestra salvo autorización expresa.</CardDescription>
          </CardHeader>
          <CardFooter>
            <span className="text-xs text-carbon-500">
              Privacidad por diseño · sin datos personales en métricas agregadas
            </span>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}
