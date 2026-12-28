import { db } from "@/db/index";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { sendEmailVerification } from "@/app/lib/email";
import { createEmailVerificationToken } from "@/app/lib/verification-token";
import { getGravatarUrl } from "@/app/lib/avatar";

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }

  const { name, email, password } = (body ?? {}) as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    password.length < 6
  ) {
    return json({ error: "Datos de registro inválidos" }, 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail));

  if (existing.length > 0) {
    return json(
      { error: "Ya existe una cuenta con este correo. Inicia sesión o usa Google." },
      409
    );
  }

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    return json({ error: "Backend no configurado" }, 500);
  }

  let res: Response;
  try {
    res = await fetch(`${backendUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: trimmedName,
        email: normalizedEmail,
        password,
      }),
      cache: "no-store",
    });
  } catch {
    return json({ error: "No se pudo conectar con el backend" }, 503);
  }

  const data = (await res.json().catch(() => null)) as {
    message?: string | string[];
    error?: string;
  } | null;

  if (!res.ok) {
    const rawMessage = data?.message ?? data?.error;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(", ")
      : typeof rawMessage === "string"
        ? rawMessage
        : "No se pudo completar el registro";
    return json({ error: message }, res.status);
  }

  try {
    await db
      .insert(users)
      .values({
        id: crypto.randomUUID(),
        email: normalizedEmail,
        name: trimmedName,
        image: getGravatarUrl(normalizedEmail),
      })
      .onConflictDoNothing();
  } catch {
    return json(
      { error: "Usuario creado en el backend, pero falló la sincronización" },
      500
    );
  }

  // Enviar correo de verificación (no bloquea el registro si falla el envío)
  try {
    const token = await createEmailVerificationToken(normalizedEmail);
    const emailResult = await sendEmailVerification(normalizedEmail, token);
    if (!emailResult.ok) {
      console.error("Error enviando correo de verificación", await emailResult.text());
    }
  } catch (error) {
    console.error("Error enviando correo de verificación", error);
  }

  return json({ ok: true }, 201);
}
