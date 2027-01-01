// Cliente fetch central para el navegador.
// Las llamadas al backend pasan por el BFF (/api/nestjs/*): la cookie de sesión
// httpOnly de NextAuth viaja automáticamente con credentials: "include" y nunca
// se lee ni se guarda un token en JavaScript.

const DEFAULT_TIMEOUT_MS = 15_000;
const NEST_BFF_PREFIX = "/api/nestjs";

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    data: unknown = null,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export type ApiBody =
  | BodyInit
  | Record<string, unknown>
  | unknown[]
  | null;

export type ApiRequestOptions = Omit<
  RequestInit,
  "body" | "headers" | "method" | "credentials"
> & {
  method?: string;
  headers?: HeadersInit;
  body?: ApiBody;
  /** Atajo para enviar JSON y fijar Content-Type. */
  json?: unknown;
  timeoutMs?: number;
  /** Por defecto incluye la cookie httpOnly de sesión (same-origin BFF). */
  credentials?: RequestCredentials;
};

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) return undefined;
  return Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
}

function isRawBody(value: ApiBody): value is BodyInit {
  return (
    typeof value === "string" ||
    value instanceof FormData ||
    value instanceof URLSearchParams ||
    value instanceof Blob ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value) ||
    (typeof ReadableStream !== "undefined" && value instanceof ReadableStream)
  );
}

function extractErrorMessage(data: unknown, status: number): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error;
    }
  }
  if (typeof data === "string" && data.trim()) return data;
  return `Error ${status}`;
}

function parseResponseBody(text: string, contentType: string): unknown {
  if (!text) return null;
  if (
    contentType.includes("application/json") ||
    text.startsWith("{") ||
    text.startsWith("[")
  ) {
    try {
      return JSON.parse(text);
    } catch {
      // Respuesta no JSON: se devuelve como texto.
    }
  }
  return text;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return path.startsWith("/") ? path : `/${path}`;
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    headers: initialHeaders,
    body,
    json,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    credentials = "include",
    signal: externalSignal,
    cache = "no-store",
    ...rest
  } = options;

  const headers = new Headers(initialHeaders);
  let payload: BodyInit | undefined;

  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(json);
  } else if (body !== undefined && body !== null) {
    if (isRawBody(body)) {
      payload = body;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      payload = JSON.stringify(body);
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  try {
    const res = await fetch(buildUrl(path), {
      ...rest,
      method,
      headers,
      body: payload,
      credentials,
      cache,
      signal: controller.signal,
    });

    if (res.status === 204 || res.status === 205) {
      if (!res.ok) {
        throw new ApiError(`Error ${res.status}`, res.status, null);
      }
      return null as T;
    }

    const text = await res.text();
    const data = parseResponseBody(
      text,
      res.headers.get("content-type") ?? ""
    );

    if (!res.ok) {
      throw new ApiError(
        extractErrorMessage(data, res.status),
        res.status,
        data,
        parseRetryAfter(res.headers.get("retry-after"))
      );
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (externalSignal?.aborted) throw err;
    if (timedOut) {
      throw new ApiError("La solicitud tardó demasiado. Intenta de nuevo.", 408);
    }
    throw new ApiError(
      "No se pudo conectar con el servidor. Revisa tu conexión.",
      0
    );
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export function nestApiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const normalized = path.replace(/^\/+/, "");
  return apiFetch<T>(`${NEST_BFF_PREFIX}/${normalized}`, options);
}

export const nestApi = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    nestApiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, json?: unknown, options?: ApiRequestOptions) =>
    nestApiFetch<T>(path, { ...options, method: "POST", json }),
  patch: <T>(path: string, json?: unknown, options?: ApiRequestOptions) =>
    nestApiFetch<T>(path, { ...options, method: "PATCH", json }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    nestApiFetch<T>(path, { ...options, method: "DELETE" }),
};
