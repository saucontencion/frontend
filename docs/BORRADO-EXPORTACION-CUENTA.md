# Borrado y exportación de cuenta (P12 T3.1)

Next.js/Auth.js es dueño de la identidad (Neon); Nest es dueño de los datos de bienestar.
La coordinación vive solo en el servidor Next (`/api/account/*`) y Nest recibe el JWT corto del BFF
con `sub` opaco (`user_subject`), igual que el resto del proxy `/api/nestjs/*`.

## Contrato con Nest

| Método | Ruta Nest | Uso | Respuesta esperada |
|---|---|---|---|
| `DELETE` | `/me` | Borrar/anonimizar datos de bienestar por `sub` | `200/202/204`; **idempotente** (repetir tras borrado también es 2xx) |
| `GET` | `/me/export` | Exportar datos de bienestar del usuario | `200` JSON objeto |

Estas rutas **no** están en la allowlist pública del proxy `/api/nestjs/*`: solo se invocan
server-side desde `/api/account/*` con `callNestAsUser` (slug tipado `"me" | "me/export"`).

## Endpoints frontend

- `GET /api/account/export` (sesión requerida): consulta perfil en Neon y `GET /me/export` en Nest;
  devuelve `{ exportedAt, source, account, wellness }` con `Cache-Control: no-store` y
  `Content-Disposition: attachment`. No incluye `passwordHash`, cuentas OAuth ni tokens.
  Valida que `wellness` sea un objeto JSON no nulo; si Neon falla → `500`, si Nest falla o
  devuelve algo inválido → `502`/`504`/`429` según corresponda. Los fallos de Nest se auditan con
  `step: "nest"` y los de Neon con `step: "neon"`.
- `POST /api/account/delete` (sesión requerida): body `{ confirmEmail }` que debe coincidir
  con el email de la sesión. Rate limit 5/min por `sub` + IP. Consulta la fila `user` en Neon al
  inicio (`500` auditado con `step: "neon"` si falla; `401` si el usuario ya no existe) y usa el
  email normalizado de la fila DB para borrar `verificationToken` (la confirmación sigue siendo
  contra el email de sesión).

## Orden de borrado y reintentos

1. `DELETE /me` en Nest con Bearer del BFF. Si falla (`429` con `Retry-After` propagado, `502`,
   `504` o `500` de configuración), **no** se toca Neon.
2. Se eliminan `verificationToken` del email y el `user` de Neon (sus `account` se borran por cascade).
3. Si paso 2 falla tras un paso 1 exitoso, el endpoint responde `500` y puede reintentarse:
   Nest debe ser idempotente y Neon sigue existiendo hasta completar.

Sin huérfanos: nunca se elimina la identidad de Neon antes de que Nest confirme el borrado.

Al completar el borrado (`204`) la respuesta expira las cookies de sesión NextAuth
(`authjs.session-token`, `__Secure-authjs.session-token` y chunks `.0`/`.1` presentes en la
petición), con `HttpOnly`, `SameSite=Lax` y `Secure` para `__Secure-*`. Además, `/api/nestjs/*`
y `/api/chat/token` comprueban `userExists(sub)` en Neon y devuelven `401` si el usuario ya no
existe, cubriendo sesiones JWT antiguas en el BFF. Nest **igualmente** debe rechazar `sub`
inexistente o borrado para JWTs ya emitidos (TTL 5 min), aunque el frontend ya no emita nuevos.

## Auditoría

`src/lib/audit.ts` emite logs JSON con `audit`, `outcome`, `sub` opaco, `step` (`nest`/`neon`) y
timestamp. No registra email, nombre, tokens ni contenido. La UI está en `/perfil-privado`.
