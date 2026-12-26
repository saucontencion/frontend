import { auth } from "@/auth";
import { sign } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET_nest as string;
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Allowlist explícita: ruta del backend -> métodos HTTP permitidos.
const ALLOWED_ROUTES: Record<string, string[]> = {
  cats: ["GET"],
};

type RouteContext = { params: Promise<{ slugArr: string[] }> };

async function proxy(req: Request, { params }: RouteContext) {
  const { slugArr } = await params;
  const slug = slugArr.join("/");
  const method = req.method.toUpperCase();

  if (!ALLOWED_ROUTES[slug]?.includes(method)) {
    return new Response(JSON.stringify({ error: "Route not allowed" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const lookupToken = sign({ email }, JWT_SECRET, { expiresIn: "1m" });
    const roleRes = await fetch(`${BACKEND_URL}/auth/role`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${lookupToken}`,
      },
      cache: "no-store",
    });

    if (!roleRes.ok) {
      const error = await roleRes.json().catch(() => null);
      return new Response(JSON.stringify(error ?? { error: "Could not resolve user role" }), {
        status: roleRes.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const user = (await roleRes.json()) as { email?: string; role?: string };

    if (!user.role || user.email !== email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const token = sign({ email, role: user.role }, JWT_SECRET, { expiresIn: "1h" });

    const res = await fetch(`${BACKEND_URL}/${slug}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json().catch(() => null);
    return new Response(JSON.stringify(data ?? { error: "Invalid backend response" }), {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "el servidor backend no esta levando brooo" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export const GET = proxy;
