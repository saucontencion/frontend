import { auth } from "@/auth";
import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { logAccountAudit } from "@/lib/audit";
import { callNestAsUser } from "@/lib/nest-user";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { eq } from "drizzle-orm";

const DELETE_RATE_LIMIT = 5;
const DELETE_RATE_WINDOW_MS = 60_000;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function POST(req: Request) {
  const session = await auth();
  const sub = session?.user?.id;
  const email = session?.user?.email;

  if (!sub || !email) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = checkRateLimit(
    `account-delete:${sub}:${getClientIp(req)}`,
    DELETE_RATE_LIMIT,
    DELETE_RATE_WINDOW_MS
  );
  if (!limit.ok) {
    return Response.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let confirmation: unknown;
  try {
    const body = (await req.json()) as { confirmEmail?: unknown };
    confirmation = body.confirmEmail;
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (
    typeof confirmation !== "string" ||
    normalizeEmail(confirmation) !== normalizeEmail(email)
  ) {
    return Response.json(
      { error: "Confirmation does not match account email" },
      { status: 400 }
    );
  }

  // 1) Primero Nest: si falla, la identidad en Neon sigue intacta y se puede reintentar.
  // El contrato de Nest debe ser idempotente por `sub` (user_subject).
  const nest = await callNestAsUser(sub, "me", "DELETE");
  if (!nest.ok) {
    logAccountAudit("account.delete", {
      sub,
      outcome: "failed",
      step: "nest",
    });
    return Response.json({ error: nest.error }, { status: nest.status });
  }

  // 2) Después Neon: credenciales/identidad y tokens de verificación (sin huérfanos).
  // `account` se borra en cascada por FK a `user.id`.
  try {
    await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.identifier, normalizeEmail(email)));
    await db.delete(users).where(eq(users.id, sub));
  } catch {
    logAccountAudit("account.delete", {
      sub,
      outcome: "failed",
      step: "neon",
    });
    return Response.json(
      { error: "Account deletion incomplete; retry the request" },
      { status: 500 }
    );
  }

  logAccountAudit("account.delete", { sub, outcome: "completed" });

  return new Response(null, { status: 204 });
}
