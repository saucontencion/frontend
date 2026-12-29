import { db } from "@/db/index";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hash } from "bcryptjs";
import { sendEmailVerification } from "@/app/lib/email";
import { createEmailVerificationToken } from "@/app/lib/verification-token";
import { getGravatarUrl } from "@/app/lib/avatar";
import { checkRateLimit, getClientIp } from "@/app/lib/rate-limit";
import { createInternalAuthHeader } from "@/app/lib/internal-jwt";

const REGISTER_IP_LIMIT = 5;
const REGISTER_IP_WINDOW_MS = 60 * 60 * 1000; // 5 registros por hora por IP

function json(body: unknown, status: number, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(
    `register:${ip}`,
    REGISTER_IP_LIMIT,
    REGISTER_IP_WINDOW_MS
  );

  if (!rateLimit.ok) {
    return json(
      { error: "Demasiados intentos. Intenta de nuevo más tarde." },
      429,
      { "Retry-After": String(rateLimit.retryAfterSeconds) }
    );
  }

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
  const internalAuth = createInternalAuthHeader("auth:sync");
  if (!backendUrl || !internalAuth) {
    return json({ error: "Backend no configurado" }, 500);
  }

  // Identidad (email + hash de contraseña) vive solo en Neon.
  const passwordHash = await hash(password, 10);

  // El id de identidad (sub) nace en Neon y es el único dato que cruza a Nest.
  const userId = crypto.randomUUID();

  try {
    await db.insert(users).values({
      id: userId,
      email: normalizedEmail,
      name: trimmedName,
      image: getGravatarUrl(normalizedEmail),
      passwordHash,
    });
  } catch {
    return json(
      { error: "Ya existe una cuenta con este correo. Inicia sesión o usa Google." },
      409
    );
  }

  // Nest solo recibe sub + nombre para crear el usuario de negocio.
  let res: Response;
  try {
    res = await fetch(`${backendUrl}/auth/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: internalAuth,
      },
      body: JSON.stringify({ sub: userId, name: trimmedName }),
      cache: "no-store",
    });
  } catch {
    await db.delete(users).where(eq(users.id, userId)).catch(() => {});
    return json({ error: "No se pudo conectar con el backend" }, 503);
  }

  if (!res.ok) {
    await db.delete(users).where(eq(users.id, userId)).catch(() => {});
    const data = (await res.json().catch(() => null)) as {
      message?: string | string[];
      error?: string;
    } | null;
    const rawMessage = data?.message ?? data?.error;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(", ")
      : typeof rawMessage === "string"
        ? rawMessage
        : "No se pudo completar el registro";
    return json({ error: message }, res.status);
  }

  // Enviar correo de verificación (no bloquea el registro si falla el envío)
  let emailSent = true;
  try {
    const token = await createEmailVerificationToken(normalizedEmail);
    const emailResult = await sendEmailVerification(normalizedEmail, token);
    if (!emailResult.ok) {
      emailSent = false;
      console.error("Error enviando correo de verificación", await emailResult.text());
    }
  } catch (error) {
    emailSent = false;
    console.error("Error enviando correo de verificación", error);
  }

  return json({ ok: true, emailSent }, 201);
}
