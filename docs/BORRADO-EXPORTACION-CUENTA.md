# Borrado y exportación de cuenta (P12 T3.1)

Next.js/Auth.js es dueño de la identidad (Neon); Nest es dueño de los datos de bienestar.
La coordinación vive solo en el servidor Next (`/api/account/*`) y Nest recibe el JWT corto del BFF
con `sub` opaco (`user_subject`), igual que el resto del proxy `/api/nestjs/*`.

## Contrato con Nest

| Método | Ruta Nest | Uso | Respuesta esperada |
|---|---|---|---|
| `DELETE` | `/me` | Borrar/anonimizar datos de bienestar por `sub` | `200/202/204`; **idempotente** (repetir tras borrado también es 2xx) |
| `GET` | `/me/export` | Exportar datos de bienestar del usuario | `200` JSON |

Ambas rutas están en la allowlist del BFF (`src/app/api/nestjs/[...slugArr]/route.ts`):
`me` → `DELETE`; `me/export` → `GET`.

## Endpoints frontend

- `GET /api/account/export` (sesión requerida): consulta perfil en Neon y `GET /me/export` en Nest;
  devuelve `{ exportedAt, source, account, wellness }` con `Cache-Control: no-store` y
  `Content-Disposition: attachment`. No incluye `passwordHash`, cuentas OAuth ni tokens.
- `POST /api/account/delete` (sesión requerida): body `{ confirmEmail }` que debe coincidir
  con el email de la sesión. Rate limit 5/min por `sub` + IP.

## Orden de borrado y reintentos

1. `DELETE /me` en Nest con Bearer del BFF. Si falla (error 5xx/502/504), **no** se toca Neon.
2. Se eliminan `verificationToken` del email y el `user` de Neon (sus `account` se borran por cascade).
3. Si paso 2 falla tras un paso 1 exitoso, el endpoint responde `500` y puede reintentarse:
   Nest debe ser idempotente y Neon sigue existiendo hasta completar.

Sin huérfanos: nunca se elimina la identidad de Neon antes de que Nest confirme el borrado.

## Auditoría

`src/lib/audit.ts` emite logs JSON con `audit`, `outcome`, `sub` opaco, `step` y timestamp.
No registra email, nombre, tokens ni contenido. La UI está en `/perfil-privado`.
