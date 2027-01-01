import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { logAccountAudit } from "@/lib/audit";
import { callNestAsUser } from "@/lib/nest-user";
import { eq } from "drizzle-orm";

function nestErrorHeaders(retryAfterSeconds?: number) {
  return retryAfterSeconds !== undefined
    ? { "Retry-After": String(retryAfterSeconds) }
    : undefined;
}

export async function GET() {
  const session = await auth();
  const sub = session?.user?.id;

  if (!sub) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let account: {
    id: string;
    name: string | null;
    email: string | null;
    emailVerified: Date | null;
    image: string | null;
  } | undefined;

  try {
    [account] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        emailVerified: users.emailVerified,
        image: users.image,
      })
      .from(users)
      .where(eq(users.id, sub))
      .limit(1);
  } catch {
    logAccountAudit("account.export", {
      sub,
      outcome: "failed",
      step: "neon",
    });
    return Response.json({ error: "Database unavailable" }, { status: 500 });
  }

  if (!account) {
    return Response.json({ error: "Account not found" }, { status: 404 });
  }

  // Fuente Nest (datos de bienestar). No se incluye el JWT ni cookies.
  const nest = await callNestAsUser(sub, "me/export", "GET");
  if (!nest.ok) {
    logAccountAudit("account.export", {
      sub,
      outcome: "failed",
      step: "nest",
    });
    return Response.json(
      { error: nest.error },
      {
        status: nest.status,
        headers:
          nest.status === 429
            ? nestErrorHeaders(nest.retryAfterSeconds)
            : undefined,
      }
    );
  }

  if (
    nest.data === null ||
    typeof nest.data !== "object" ||
    Array.isArray(nest.data)
  ) {
    logAccountAudit("account.export", {
      sub,
      outcome: "failed",
      step: "nest",
    });
    return Response.json({ error: "Invalid backend response" }, { status: 502 });
  }

  logAccountAudit("account.export", { sub, outcome: "completed" });

  return Response.json(
    {
      exportedAt: new Date().toISOString(),
      source: "nextauth-neon+nest",
      account: {
        id: account.id,
        name: account.name,
        email: account.email,
        emailVerified: account.emailVerified?.toISOString() ?? null,
        image: account.image,
      },
      wellness: nest.data,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": 'attachment; filename="datos-cuenta.json"',
      },
    }
  );
}
