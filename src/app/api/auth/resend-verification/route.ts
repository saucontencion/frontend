import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createEmailVerificationToken,
  hasRecentVerificationToken,
} from "@/app/lib/verification-token";
import { sendEmailVerification } from "@/app/lib/email";
import { checkRateLimit } from "@/app/lib/rate-limit";

const IP_LIMIT = 10;
const IP_WINDOW_MS = 60 * 60 * 1000; // 10 reenvíos por hora por IP

function json(body: unknown, status: number, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function getClientIp(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(
    `resend-verification:${ip}`,
    IP_LIMIT,
    IP_WINDOW_MS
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

  const { email } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || !email.trim()) {
    return json({ error: "Correo inválido" }, 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const [user] = await db
      .select({ id: users.id, emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (
      user &&
      !user.emailVerified &&
      !(await hasRecentVerificationToken(normalizedEmail))
    ) {
      const token = await createEmailVerificationToken(normalizedEmail);
      const emailResult = await sendEmailVerification(normalizedEmail, token);
      if (!emailResult.ok) {
        console.error("Error enviando correo de verificación", await emailResult.text());
      }
    }
  } catch (error) {
    console.error("Error reenviando verificación", error);
  }

  // Respuesta genérica siempre para no filtrar si el correo existe.
  return json({ ok: true }, 200);
}
