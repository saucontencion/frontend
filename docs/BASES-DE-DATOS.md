# Arquitectura de bases de datos (regla obligatoria)

Este proyecto usa **dos bases PostgreSQL distintas** con propósitos que **no se deben mezclar**.
No son réplicas ni una copia de la otra: cada una es dueña de un conjunto de tablas y tiene su propio `DATABASE_URL`.

| | Identidad — Neon (frontend) | Bienestar/negocio — PostgreSQL backend (NestJS) |
|---|---|---|
| Motor / ORM | Neon PostgreSQL + Drizzle | PostgreSQL propio + Prisma |
| Configuración | `frontend/src/db/index.ts`, `src/db/schema.ts`, `drizzle.config.ts` | `backend/prisma/schema.prisma`, `backend/.env` (`DATABASE_URL`) |
| Dueño | NextAuth / Auth.js | NestJS |
| Propósito | Identidad, autenticación y sesión (JWT) | Negocio y datos de bienestar |

## Frontend — Neon (PostgreSQL) + NextAuth + Drizzle

Tablas actuales:

- `user` → usuario para Auth.js: `id`, `name`, `email`, `emailVerified`, `image`, `passwordHash` (bcrypt, `null` si solo usa Google/Resend). **No** guarda rol ni datos de negocio.
- `account` → cuentas de proveedores OAuth (Google, etc.) y tokens del proveedor.
- `verificationToken` → tokens de un solo uso para magic link (Resend) y verificación de correo propia.

No hay tabla `session`: la sesión es JWT (`session: { strategy: "jwt" }`).
El hash de contraseña se valida solo en Next (CredentialsProvider); Nest nunca lo recibe.

## Backend NestJS — PostgreSQL propio + Prisma

Modelos actuales (`prisma/schema.prisma`):

- `User` (`user`) → usuario de NestJS: `id`, `authSub` (sub opaco de Neon), `name`, `email` (opcional, solo contacto), `role`, `deletedAt`. **No** guarda contraseña.
- `Cat` (`cat`) → datos de gatos (módulo demo `/cats`).
- `Zookeeper` (`zookeeper`) → cuidadores de gatos y relación con `user`.

`cat`, `zookeeper`, `/zoo`, `/cats` y los roles `admin`/`zoo` se conservan intencionalmente.
El código marcado con `TODO(limpieza)` no se usa hoy y queda pendiente de revisión/eliminación futura.

> **Frontera de identidad:** vive en NextAuth + Neon (email, contraseña, verificación, sesión).
> Nest solo expone `POST /auth/sync` (sub + nombre + email de contacto, protegido con JWT interno EdDSA (`Authorization: Bearer`)) y `GET /auth/role`.
> El email se guarda en Nest solo como contacto: no viaja en el JWT del BFF ni en grants.
> No existen `/auth/login`, `/auth/register`, `/auth/set-password` ni `/auth/clear-password` en Nest.

## Reglas de oro

1. **NO** crear tablas de negocio/bienestar en Neon.
2. **NO** guardar sesiones, cuentas OAuth, contraseñas de NextAuth ni tokens de Auth.js en el PostgreSQL del backend.
3. Drizzle apunta únicamente a Neon (`DATABASE_URL` del frontend); Prisma apunta únicamente al PostgreSQL del backend (`DATABASE_URL` del backend). Son URLs distintas.
4. No asumir que una base contiene los datos de la otra. Sin joins ni FKs entre bases; Nest identifica al usuario por `authSub` opaco.
5. Ambas bases se consultan **solo desde servidor**; nunca desde el navegador.

## Variables y secretos

- Frontend: `DATABASE_URL` → Neon. `NEXT_PUBLIC_BACKEND_URL` → API Nest. `INTERNAL_JWT_PRIVATE_KEY` + `INTERNAL_JWT_KID` firman el JWT interno EdDSA de vida corta. `JWT_SECRET_nest` firma el JWT corto `{ sub }` que emite el BFF.
- Backend: `DATABASE_URL` → PostgreSQL propio (nunca Neon). `INTERNAL_JWT_PUBLIC_KEYS` verifica el JWT interno que protege `/auth/sync`. `JWT_SECRET` debe coincidir con `JWT_SECRET_nest` del frontend (BFF → Nest).

Si una tarea requiere datos que no están en la base esperada, primero revisa este documento:
probablemente el cambio pertenece al otro repositorio o requiere un endpoint explícito.
