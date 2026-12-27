import { auth } from "@/auth";
import { sign } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET_nest;
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  if (!JWT_SECRET || !BACKEND_URL) {
    return json({ error: "Configuración de autenticación incompleta" }, 500);
  }

  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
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

  try {
    const lookupToken = sign({ email }, JWT_SECRET, { expiresIn: "1m" });
    const roleRes = await fetch(`${BACKEND_URL}/auth/role`, {
      method: "GET",
      headers: { Authorization: `Bearer ${lookupToken}` },
      cache: "no-store",
    });

    if (!roleRes.ok) {
      const error = await roleRes.json().catch(() => null);
      return json(error ?? { error: "Could not resolve user role" }, roleRes.status);
    }

    const user = (await roleRes.json()) as { email?: string; role?: string };
    if (!user.role || user.email !== email) {
      return json({ error: "Unauthorized" }, 401);
    }

    const token = sign({ email, role: user.role }, JWT_SECRET, { expiresIn: "1m" });
    const res = await fetch(`${BACKEND_URL}/auth/set-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);
    return json(data ?? (res.ok ? { ok: true } : { error: "No se pudo actualizar la contraseña" }), res.status);
  } catch {
    return json({ error: "No se pudo conectar con el backend" }, 503);
  }
}
