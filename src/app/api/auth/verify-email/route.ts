import { NextRequest, NextResponse } from "next/server";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { hashVerificationToken } from "@/app/lib/verification-token";
import { getGravatarUrl } from "@/app/lib/avatar";
import { checkRateLimit, getClientIp } from "@/app/lib/rate-limit";

const CONFIRM_IP_LIMIT = 10;
const CONFIRM_IP_WINDOW_MS = 15 * 60 * 1000; // 10 intentos por 15 minutos

function json(body: unknown, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

export async function GET(req: NextRequest) {
  const loginUrl = new URL("/login", req.url);
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    loginUrl.searchParams.set("error", "token_invalido");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const tokenHash = hashVerificationToken(token);
    const [record] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, tokenHash),
          gt(verificationTokens.expires, new Date())
        )
      )
      .limit(1);

    if (!record) {
      loginUrl.searchParams.set("error", "token_invalido");
      return NextResponse.redirect(loginUrl);
    }

    const [user] = await db
      .select({ emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.email, record.identifier))
      .limit(1);

    if (!user) {
      loginUrl.searchParams.set("error", "token_invalido");
      return NextResponse.redirect(loginUrl);
    }

    if (user.emailVerified) {
      await db
        .delete(verificationTokens)
        .where(
          and(
            eq(verificationTokens.identifier, record.identifier),
            eq(verificationTokens.token, tokenHash)
          )
        );
      loginUrl.searchParams.set("verified", "1");
      return NextResponse.redirect(loginUrl);
    }

    // No verificamos solo con el enlace: pedimos la contraseña del registro
    // para evitar que un pre-registro ajeno active la cuenta al hacer clic.
    const confirmUrl = new URL("/verify-email/confirm", req.url);
    confirmUrl.searchParams.set("token", token);
    return NextResponse.redirect(confirmUrl);
  } catch (error) {
    console.error("Error verificando correo", error);
    loginUrl.searchParams.set("error", "verificacion_fallida");
    return NextResponse.redirect(loginUrl);
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(
    `verify-email-confirm:${ip}`,
    CONFIRM_IP_LIMIT,
    CONFIRM_IP_WINDOW_MS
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

  const { token, password } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof token !== "string" ||
    !token ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return json({ error: "Datos inválidos" }, 400);
  }

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    return json({ error: "Backend no configurado" }, 500);
  }

  try {
    const tokenHash = hashVerificationToken(token);
    const [record] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, tokenHash),
          gt(verificationTokens.expires, new Date())
        )
      )
      .limit(1);

    if (!record) {
      return json({ error: "El enlace de verificación es inválido o expiró." }, 400);
    }

    const [user] = await db
      .select({ emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.email, record.identifier))
      .limit(1);

    if (!user) {
      return json({ error: "El enlace de verificación es inválido o expiró." }, 400);
    }

    if (user.emailVerified) {
      await db
        .delete(verificationTokens)
        .where(
          and(
            eq(verificationTokens.identifier, record.identifier),
            eq(verificationTokens.token, tokenHash)
          )
        );
      return json({ ok: true }, 200);
    }

    let loginRes: Response;
    try {
      loginRes = await fetch(`${backendUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: record.identifier, password }),
        cache: "no-store",
      });
    } catch {
      return json({ error: "No se pudo conectar con el backend" }, 503);
    }

    if (!loginRes.ok) {
      return json({ error: "La contraseña no es correcta." }, 400);
    }

    await db
      .update(users)
      .set({
        emailVerified: new Date(),
        image: sql`COALESCE(${users.image}, ${getGravatarUrl(record.identifier)})`,
      })
      .where(eq(users.email, record.identifier));

    await db
      .delete(verificationTokens)
      .where(
        and(
          eq(verificationTokens.identifier, record.identifier),
          eq(verificationTokens.token, tokenHash)
        )
      );

    return json({ ok: true }, 200);
  } catch (error) {
    console.error("Error verificando correo", error);
    return json({ error: "No se pudo verificar el correo. Intenta de nuevo." }, 500);
  }
}
