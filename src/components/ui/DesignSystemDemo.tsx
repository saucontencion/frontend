"use client";

import { useCallback, useState } from "react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Progress from "@/components/ui/Progress";
import Dialog from "@/components/ui/Dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

const palette = [
  { name: "Verde profundo", hex: "#2F6B57", className: "bg-brand-600" },
  { name: "Terracota", hex: "#C97B5A", className: "bg-terracota-500" },
  { name: "Marfil", hex: "#FAF8F4", className: "bg-marfil-100 border border-carbon-200" },
  { name: "Carbón", hex: "#1F2421", className: "bg-carbon-800" },
];

export default function DesignSystemDemo() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 py-4">
      <header>
        <Badge variant="accent" className="mb-3">
          Design system P5
        </Badge>
        <h1 className="font-serif text-4xl font-semibold text-carbon-900">
          Tipografía y tokens de Florece
        </h1>
        <p className="mt-2 max-w-2xl font-sans text-base text-carbon-600">
          Los titulares usan la serif humanista Lora y el cuerpo la sans Inter.
          Esta página demuestra tokens, componentes base y estados accesibles.
        </p>
      </header>

      <section aria-labelledby="paleta-title">
        <h2 id="paleta-title" className="font-serif text-2xl font-semibold text-carbon-900">
          Paleta
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {palette.map((color) => (
            <li key={color.hex} className="overflow-hidden rounded-brand border border-brand-600/15 bg-marfil-50">
              <div className={`h-16 ${color.className}`} aria-hidden="true" />
              <div className="p-3">
                <p className="text-sm font-semibold text-carbon-900">{color.name}</p>
                <p className="font-mono text-xs text-carbon-500">{color.hex}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="botones-title">
        <h2 id="botones-title" className="font-serif text-2xl font-semibold text-carbon-900">
          Botones
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button>Primario</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="accent">Acento</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Peligro</Button>
          <Button disabled>Deshabilitado</Button>
          <Button loading>Guardando</Button>
        </div>
      </section>

      <section aria-labelledby="badges-title">
        <h2 id="badges-title" className="font-serif text-2xl font-semibold text-carbon-900">
          Badges
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="brand">Marca</Badge>
          <Badge variant="accent">Acento</Badge>
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="success">Éxito</Badge>
          <Badge variant="warning">Alerta</Badge>
          <Badge variant="danger">Peligro</Badge>
          <Badge variant="info">Información</Badge>
        </div>
      </section>

      <section aria-labelledby="card-progress-title" className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle id="card-progress-title">Card y Progress</CardTitle>
            <CardDescription>
              Progress es presentacional: recibe un valor 0–100 y expone
              role=&quot;progressbar&quot;.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Progress value={50} label="Progreso de ejemplo" showValue />
            <Progress value={90} label="Casi listo" showValue />
          </CardContent>
          <CardFooter>
            <Badge variant="brand">12 px de radio</Badge>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dialog accesible</CardTitle>
            <CardDescription>
              Se cierra con Escape, atrapa el foco y lo devuelve al botón que lo abrió.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setOpen(true)}>Abrir diálogo</Button>
          </CardContent>
        </Card>
      </section>

      <Dialog
        open={open}
        onClose={close}
        title="Diálogo de ejemplo"
        description="Puedes cerrarlo con el botón, con Escape o haciendo clic fuera."
        footer={
          <Button onClick={close}>Entendido</Button>
        }
      >
        <p>
          Este diálogo usa <code>role=&quot;dialog&quot;</code>,{" "}
          <code>aria-modal=&quot;true&quot;</code> y etiquetas asociadas.
        </p>
      </Dialog>
    </div>
  );
}
