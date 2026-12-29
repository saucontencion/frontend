import { auth } from "@/auth";
import { sign } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET_nest as string;
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Allowlist explícita: patrón de ruta del backend -> métodos HTTP permitidos.
const ALLOWED_ROUTES: { pattern: RegExp; methods: string[] }[] = [
  { pattern: /^cats$/, methods: ["GET"] },
  { pattern: /^chat\/directory$/, methods: ["GET"] },
  { pattern: /^chat\/contacts$/, methods: ["GET", "POST"] },
  { pattern: /^chat\/contacts\/\d+\/(block|unblock)$/, methods: ["PATCH"] },
  { pattern: /^chat\/consents$/, methods: ["GET", "POST"] },
];

type RouteContext = { params: Promise<{ slugArr: string[] }> };

async function proxy(req: Request, { params }: RouteContext) {
  const { slugArr } = await params;
  const slug = slugArr.join("/");
  const method = req.method.toUpperCase();

  const rule = ALLOWED_ROUTES.find(({ pattern }) => pattern.test(slug));
  if (!rule?.methods.includes(method)) {
    return new Response(JSON.stringify({ error: "Route not allowed" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const session = await auth();
  const sub = session?.user?.id;

  if (!sub) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // Solo cruza el sub opaco; Nest resuelve id interno y rol desde su BD.
    const token = sign({ sub }, JWT_SECRET, { expiresIn: "1m" });
    const hasBody = method !== "GET" && method !== "HEAD";
    const body = hasBody ? await req.text() : undefined;

    const res = await fetch(`${BACKEND_URL}/${slug}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body,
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
export const POST = proxy;
export const PATCH = proxy;
