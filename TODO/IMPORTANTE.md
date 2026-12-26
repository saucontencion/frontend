# IMPORTANTE — Seguridad y errores en `/api/nestjs/[...slugArr]`

Archivo afectado: `src/app/api/nestjs/[...slugArr]/route.ts`
Consumidor actual: `src/app/dashboard/page.tsx` (`getCats` hace `POST /api/nestjs/cats`).

## 1. Escalada de privilegios: el `role` viene del navegador

**Ubicación:** `src/app/api/nestjs/[...slugArr]/route.ts:8-17`

```ts
const { email, role } = await req.json();
...
const payload = { email, role };
const token = sign(payload, process.env.JWT_SECRET_nest as string, { expiresIn: "1h" });
```

**Contexto:** El cliente manda `{ email, role }` en el body (`dashboard/page.tsx` envía `role: "zoo"`) y la ruta de Next firma ese `role` tal cual con el secreto compartido con NestJS. El backend confía en el payload del JWT (`AuthGuard` asigna `request.user = payload` y `RolesGuard`/`CatsService` usan `user.role`).

**Riesgo:** Cualquier usuario autenticado en NextAuth puede modificar la petición y mandar `role: "admin"` o el email que quiera; Next le firma un JWT válido y NestJS lo acepta como admin. El middleware de Next solo valida que exista sesión, no el rol ni que el email del body coincida con la sesión.

**Arreglo recomendado:** No aceptar `email` ni `role` desde el body. Obtener el usuario desde la sesión de NextAuth (`auth()`) o consultar el rol real en la base de datos del backend, y firmar el JWT con esos datos del servidor. Validar además que el email corresponda al usuario autenticado.

## 2. La ruta devuelve 200 aunque NestJS responda 401/404/500

**Ubicación:** `src/app/api/nestjs/[...slugArr]/route.ts:25-37`

```ts
const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${slug}`, { ... });
const data = await res.json();
return new Response(JSON.stringify(data), { status: 200 });
```

**Contexto:** La respuesta del backend se reenvía siempre con `status: 200`, sin mirar `res.status`. Solo los errores de red/JSON caen en el `catch` y devuelven `503`.

**Riesgo:** Un `401` (token inválido), `403`, `404` o `500` real de NestJS llega al frontend como `200`, ocultando el error. El dashboard hace `res.json()` y muestra el cuerpo del error como si fuera datos válidos, dificultando el diagnóstico.

**Arreglo recomendado:** Propagar el estado real del backend, por ejemplo `return new Response(JSON.stringify(data), { status: res.status })`, y opcionalmente manejar `res.ok === false` antes de parsear para devolver un error consistente.
