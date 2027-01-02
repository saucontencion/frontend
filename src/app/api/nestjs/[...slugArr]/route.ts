import { auth } from "@/auth";
import { userExists } from "@/lib/active-user";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { signUserToken } from "@/lib/user-jwt";

const BACKEND_URL = process.env.BACKEND_URL?.replace(/\/+$/, "");

const RATE_LIMIT = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;
const BACKEND_TIMEOUT_MS = 10_000;

// Allowlist explícita: patrón de ruta del backend (relativa a /api/v1) -> métodos permitidos.
const ALLOWED_ROUTES: { pattern: RegExp; methods: string[] }[] = [
  { pattern: /^cats$/, methods: ["GET"] },
  { pattern: /^chat\/directory$/, methods: ["GET"] },
  { pattern: /^chat\/contacts$/, methods: ["GET", "POST"] },
  { pattern: /^chat\/contacts\/\d+\/(block|unblock)$/, methods: ["PATCH"] },
  { pattern: /^chat\/consents$/, methods: ["GET", "POST"] },
];

type RouteContext = { params: Promise<{ slugArr: string[] }> };

function jsonResponse(
  body: unknown,
  status: number,
  headers?: Record<string, string>
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

async function proxy(req: Request, { params }: RouteContext) {
  const { slugArr } = await params;
  const slug = slugArr.join("/");
  const method = req.method.toUpperCase();

  const rule = ALLOWED_ROUTES.find(({ pattern }) => pattern.test(slug));
  if (!rule?.methods.includes(method)) {
    return jsonResponse({ error: "Route not allowed" }, 403);
  }

  const session = await auth();
  const sub = session?.user?.id;

  if (!sub) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const limit = checkRateLimit(
    `${sub}:${getClientIp(req)}`,
    RATE_LIMIT,
    RATE_LIMIT_WINDOW_MS
  );
  if (!limit.ok) {
    return jsonResponse(
      { error: "Too many requests" },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) }
    );
  }

  if (!(await userExists(sub))) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  if (!BACKEND_URL) {
    return jsonResponse({ error: "Backend not configured" }, 500);
  }

  const token = signUserToken(sub);
  if (!token) {
    return jsonResponse({ error: "Auth not configured" }, 500);
  }

  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await req.text() : undefined;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);

  try {
    const res = await fetch(`${BACKEND_URL}/${slug}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body,
      signal: controller.signal,
    });

    if (res.status === 204 || res.status === 205 || res.status === 304 || method === "HEAD") {
      return new Response(null, { status: res.status });
    }

    const contentType = res.headers.get("content-type") ?? "";
    const text = await res.text();

    if (contentType.includes("application/json")) {
      try {
        return jsonResponse(JSON.parse(text), res.status);
      } catch {
        return jsonResponse({ error: "Invalid backend response" }, 502);
      }
    }

    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": contentType || "text/plain" },
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return jsonResponse({ error: "Backend timeout" }, 504);
    }
    return jsonResponse({ error: "Backend unavailable" }, 502);
  } finally {
    clearTimeout(timeout);
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
