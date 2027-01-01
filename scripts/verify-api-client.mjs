// Verificación sin frameworks del cliente BFF (src/lib/api-client.ts):
// timeout, red caída, errores HTTP y fallback de los consumidores actuales.
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = new URL("..", import.meta.url);

const source = await readFile(new URL("src/lib/api-client.ts", root), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2022,
  },
});

const dir = await mkdtemp(join(tmpdir(), "api-client-verify-"));
const entry = join(dir, "api-client.mjs");
await writeFile(entry, outputText);

const { apiFetch, ApiError } = await import(pathToFileURL(entry).href);
const originalFetch = globalThis.fetch;
const tests = [];

function test(name, fn) {
  tests.push([name, fn]);
}

test("timeout del cliente -> ApiError 408 con mensaje claro", async () => {
  globalThis.fetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      init.signal.addEventListener("abort", () => {
        const err = new Error("aborted");
        err.name = "AbortError";
        reject(err);
      });
    });

  await assert.rejects(
    () => apiFetch("/lento", { timeoutMs: 20 }),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 408);
      assert.match(err.message, /tardó demasiado/);
      return true;
    },
  );
});

test("fetch rechazado (red caída) -> ApiError 0 con mensaje claro", async () => {
  globalThis.fetch = async () => {
    throw new TypeError("fetch failed");
  };

  await assert.rejects(
    () => apiFetch("/api/nestjs/cats"),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 0);
      assert.match(err.message, /No se pudo conectar con el servidor/);
      return true;
    },
  );
});

test("BFF 504 backend caído/lento -> ApiError 504 con mensaje del BFF", async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: "Backend timeout" }), {
      status: 504,
      headers: { "Content-Type": "application/json" },
    });

  await assert.rejects(
    () => apiFetch("/api/nestjs/cats"),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 504);
      assert.equal(err.message, "Backend timeout");
      return true;
    },
  );
});

test("429 conserva Retry-After y mensaje normalizado", async () => {
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: { "Content-Type": "application/json", "Retry-After": "45" },
    });

  await assert.rejects(
    () => apiFetch("/api/nestjs/chat/contacts"),
    (err) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 429);
      assert.equal(err.message, "Too many requests");
      assert.equal(err.retryAfterSeconds, 45);
      return true;
    },
  );
});

test("éxito JSON incluye credenciales same-origin y parsea respuesta", async () => {
  let seen;
  globalThis.fetch = async (url, init) => {
    seen = { url, init };
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const data = await apiFetch("/api/nestjs/cats");
  assert.deepEqual(data, { ok: true });
  assert.equal(seen.url, "/api/nestjs/cats");
  assert.equal(seen.init.credentials, "include");
});

const contacts = await readFile(
  new URL("src/components/simple-peer/ContactsManager.tsx", root),
  "utf8",
);
const dashboard = await readFile(
  new URL("src/app/dashboard/page.tsx", root),
  "utf8",
);
const chatBoundary = await readFile(
  new URL("src/features/chat/ChatErrorBoundary.tsx", root),
  "utf8",
);

assert.match(contacts, /setError\(/, "ContactsManager debe capturar errores del BFF");
assert.match(contacts, /\{error &&/, "ContactsManager debe renderizar el error sin romper la UI");
assert.match(dashboard, /setError\(/, "dashboard debe capturar errores del BFF");
assert.match(dashboard, /role="alert"/, "dashboard debe mostrar el error en un alert");
assert.match(chatBoundary, /getDerivedStateFromError/, "chat debe tener error boundary aislado");
assert.doesNotMatch(
  contacts + dashboard,
  /catch\s*\([^)]*\)\s*\{\s*\}/,
  "los consumidores no deben tragarse errores en silencio",
);

try {
  for (const [name, fn] of tests) {
    await fn();
    console.log(`ok - ${name}`);
  }
  console.log(`ok - fallback estático de consumidores (${tests.length + 1} checks)`);
} finally {
  globalThis.fetch = originalFetch;
  await rm(dir, { recursive: true, force: true });
}
