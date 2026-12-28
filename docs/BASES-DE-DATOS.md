# Arquitectura de bases de datos (regla obligatoria)

Este proyecto usa **dos bases de datos distintas** con propósitos que **no se deben mezclar**.
No son réplicas ni una copia de la otra: cada una es dueña de un conjunto de tablas.

| | Neon (PostgreSQL) | Backend NestJS (SQLite) |
|---|---|---|
| Motor / ORM | Neon PostgreSQL + Drizzle | SQLite + TypeORM (`backend/database.sqlite`) |
| Configuración | `frontend/src/db/index.ts`, `src/db/schema.ts` | `backend/src/app.module.ts` |
| Dueño | NextAuth / Auth.js | Negocio y credenciales de NestJS |
| Propósito | Autenticación y sesiones | Usuarios con contraseña/rol y datos de negocio |

## Neon (PostgreSQL) — SOLO NextAuth/Auth.js

Tablas actuales:

- `user` → espejo del usuario para Auth.js: `id`, `name`, `email`, `emailVerified`, `image`. **No** guarda contraseña ni rol.
- `account` → cuentas de proveedores OAuth (Google, etc.) y tokens del proveedor.
- `session` → sesiones creadas por el adapter / flujo de credenciales.
- `verificationToken` → tokens de un solo uso para magic link (Resend) y verificación de correo propia.

La tabla `authenticator` fue eliminada porque no se usa WebAuthn.

## Backend NestJS (SQLite) — SOLO negocio y credenciales

Tablas actuales:

- `user` → usuario de NestJS: `id`, `name`, `email`, `password` (hash bcrypt o `null`), `role`, `deletedAt`.
  Es la fuente de verdad para validar credenciales (`POST /auth/login`) y roles (`GET /auth/role`).
  `deletedAt` se conserva intencionalmente.
- `cat` → datos de gatos (módulo demo `/cats`, usado por el dashboard).
- `zookeeper` → cuidadores de gatos y relación con `user` (módulo `/zoo`).

`cat`, `zookeeper`, `/zoo`, `/cats` y los roles `admin`/`zoo` se conservan intencionalmente.
El código marcado con `TODO(limpieza)` no se usa hoy y queda pendiente de revisión/eliminación futura.

## Reglas de oro

1. **NO** crear tablas de negocio en Neon.
2. **NO** guardar sesiones, cuentas OAuth ni tokens de Auth.js en SQLite.
3. Drizzle apunta únicamente a Neon (`DATABASE_URL`); TypeORM apunta únicamente a SQLite (`database.sqlite`).
4. No asumir que una base contiene los datos de la otra. Son almacenes independientes.
5. La identidad compartida entre ambas es el **email normalizado** (`trim().toLowerCase()`), no un ID común.
6. Ambas bases se consultan **solo desde servidor**; nunca desde el navegador.

## Sincronización entre bases

- `POST /api/register` (frontend): crea primero el usuario en Nest (`POST /auth/register`) y luego inserta el espejo en Neon (`user`).
- Login con Google o magic link (Resend): Auth.js crea/actualiza el usuario en Neon y lo sincroniza con Nest mediante `POST /auth/sync` (protegido con `x-internal-secret`).
- Reclamación de cuenta no verificada: antes de vincular/verificar se invalida la contraseña previa en Nest con `POST /auth/clear-password` (protegido con `x-internal-secret`).
- Login por credenciales: valida email/contraseña contra Nest (`POST /auth/login`) y exige que el usuario exista y esté verificado en Neon.
- `POST /auth/set-password`: cambia solo `password` del usuario autenticado en Nest.

## Variables y secretos

- Frontend: `DATABASE_URL` → Neon. `NEXT_PUBLIC_BACKEND_URL` → API Nest. `INTERNAL_SYNC_SECRET` debe coincidir con el del backend.
- Backend: SQLite embebido (`database.sqlite`), sin URL de Neon. `INTERNAL_SYNC_SECRET` protege `/auth/sync` y `/auth/clear-password`. `JWT_SECRET` debe coincidir con `JWT_SECRET_nest` del frontend.

Si una tarea requiere datos que no están en la base esperada, primero revisa este documento:
probablemente el cambio pertenece al otro repositorio o requiere un endpoint de sincronización explícito.
