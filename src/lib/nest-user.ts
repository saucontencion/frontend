import { signUserToken } from "./user-jwt";

const BACKEND_URL = process.env.BACKEND_URL?.replace(/\/+$/, "");
const BACKEND_TIMEOUT_MS = 10_000;

export type NestUserCallResult =
  | { ok: true; status: number; data: unknown }
  | {
      ok: false;
      status: number;
      error: string;
      upstreamStatus?: number;
    };

// Llamada servidor-a-servidor a Nest con el JWT corto del BFF.
// No reenvía cookies de sesión ni expone el token fuera del servidor.
export async function callNestAsUser(
  sub: string,
  slug: string,
  method: "GET" | "DELETE",
  body?: unknown
): Promise<NestUserCallResult> {
  if (!BACKEND_URL) {
    return { ok: false, status: 500, error: "Backend not configured" };
  }

  const token = signUserToken(sub);
  if (!token) {
    return { ok: false, status: 500, error: "Auth not configured" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);

  try {
    const res = await fetch(`${BACKEND_URL}/${slug}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: controller.signal,
    });

    if (res.status === 204 || res.status === 205) {
      if (!res.ok) {
        return {
          ok: false,
          status: 502,
          error: "Backend rejected request",
          upstreamStatus: res.status,
        };
      }
      return { ok: true, status: res.status, data: null };
    }

    const contentType = res.headers.get("content-type") ?? "";
    const text = await res.text();

    if (!res.ok) {
      return {
        ok: false,
        status: 502,
        error: "Backend rejected request",
        upstreamStatus: res.status,
      };
    }

    if (!text) {
      return { ok: true, status: res.status, data: null };
    }

    if (contentType.includes("application/json")) {
      try {
        return { ok: true, status: res.status, data: JSON.parse(text) };
      } catch {
        return { ok: false, status: 502, error: "Invalid backend response" };
      }
    }

    return { ok: true, status: res.status, data: text };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, status: 504, error: "Backend timeout" };
    }
    return { ok: false, status: 502, error: "Backend unavailable" };
  } finally {
    clearTimeout(timeout);
  }
}
