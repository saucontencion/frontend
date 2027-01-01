import Link from "next/link";
import { CheckCircle2, Heart, Sparkles, ShieldCheck } from "lucide-react";
import ButtonAuth from "@/components/ButtonAuth";
import { SignInResend } from "@/components/siginresend";
import SignIn from "@/components/signin";
import UserAvatar from "@/components/UserAvatar";
import Badge from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/button-styles";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

const pasos = [
  {
    titulo: "Evalúa",
    texto: "Descubre cómo se expresan tus 26 fortalezas. No es un diagnóstico.",
  },
  {
    titulo: "Practica",
    texto: "Elige una práctica breve de cinco minutos adaptada a tu día.",
  },
  {
    titulo: "Mide",
    texto: "Observa tu progreso con calma, sin puntuaciones ni presión.",
  },
];

export default function Homepage() {
  return (
    <div className="bg-marfil-100">
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="accent" className="mb-4">
            Florece · Tus fortalezas, en práctica
          </Badge>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-carbon-900 sm:text-5xl">
            No necesitas ser otra persona. Necesitas practicar lo que ya eres.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-carbon-600">
            Cinco minutos hoy. Una fortaleza para siempre. Evalúa tus fortalezas,
            practica con ejercicios breves y mide tu bienestar con honestidad.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className={buttonClasses({ variant: "primary", size: "lg" })}>
              Empieza gratis
            </Link>
            <Link href="/login" className={buttonClasses({ variant: "secondary", size: "lg" })}>
              Ya tengo cuenta
            </Link>
          </div>
          <p className="mt-4 text-xs text-carbon-500">
            Florece no es un diagnóstico ni sustituye atención profesional.
          </p>
        </div>
      </section>

      <section aria-labelledby="como-funciona" className="mx-auto max-w-6xl px-4 pb-12">
        <h2 id="como-funciona" className="text-center font-serif text-3xl font-semibold text-carbon-900">
          Cómo funciona
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {pasos.map((paso, index) => (
            <Card key={paso.titulo}>
              <CardHeader>
                <span className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 font-semibold text-brand-700">
                  {index + 1}
                </span>
                <CardTitle>{paso.titulo}</CardTitle>
                <CardDescription>{paso.texto}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="principios" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <Heart className="h-6 w-6 text-terracota-600" aria-hidden="true" />
              <CardTitle>Rigor con calidez</CardTitle>
              <CardDescription>
                Basado en psicología positiva aplicada, explicado sin jerga.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <ShieldCheck className="h-6 w-6 text-brand-600" aria-hidden="true" />
              <CardTitle>Privacidad real</CardTitle>
              <CardDescription>
                Tus datos son tuyos. Puedes exportarlos o borrarlos cuando quieras.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Sparkles className="h-6 w-6 text-terracota-600" aria-hidden="true" />
              <CardTitle>Equilibrio</CardTitle>
              <CardDescription>
                Ninguna fortaleza en exceso: buscamos prácticas sostenibles.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <section aria-labelledby="acceso" className="mx-auto max-w-6xl px-4 pb-16">
        <h2 id="acceso" className="text-center font-serif text-3xl font-semibold text-carbon-900">
          Empieza por aquí
        </h2>
        <div className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Sesión actual</CardTitle>
              <CardDescription>Accede o crea tu cuenta para continuar.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <UserAvatar />
              <ButtonAuth />
              <Link href="/login" className={buttonClasses({ variant: "primary", size: "sm" })}>
                Ir a iniciar sesión
              </Link>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Acceso rápido</CardTitle>
              <CardDescription>Google o enlace mágico por correo.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <SignIn />
              <SignInResend />
            </CardContent>
          </Card>
        </div>
        <p className="mt-6 text-center text-sm text-carbon-500">
          <CheckCircle2 className="mr-1 inline h-4 w-4 text-brand-600" aria-hidden="true" />
          ¿Eres profesional?{" "}
          <Link href="/profesional" className="font-semibold text-brand-700 underline">
            Conoce el panel profesional
          </Link>
        </p>
      </section>
    </div>
  );
}
