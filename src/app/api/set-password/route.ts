import { auth } from "@/auth";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  const session = await auth();
  const sub = session?.user?.id;

  if (!sub) {
    return json({ error: "Unauthorized" }, 401);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }

  const { password } = (body ?? {}) as Record<string, unknown>;
  if (typeof password !== "string" || password.length < 6) {
    return json({ error: "La contraseña debe tener al menos 6 caracteres" }, 400);
  }
  if (password.length > 72) {
    return json({ error: "La contraseña no puede superar 72 caracteres" }, 400);
  }

  // La credencial vive solo en Neon (identidad); Nest no participa.
  try {
    const passwordHash = await hash(password, 10);
    const updated = await db
      .update(users)
      .set({ passwordHash })
      .where(eq(users.id, sub))
      .returning({ id: users.id });

    if (updated.length === 0) {
      return json({ error: "Unauthorized" }, 401);
    }

    return json({ ok: true }, 200);
  } catch {
    return json({ error: "No se pudo actualizar la contraseña" }, 500);
  }
}
