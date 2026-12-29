> Documento canónico actualizado: [`docs/BASES-DE-DATOS.md`](docs/BASES-DE-DATOS.md).
> Esta nota queda como referencia histórica.

No exactamente. La división no es "público vs privado" ni "vistas sin autenticación vs datos personales". Es simplemente **qué tablas pertenecen a cada base de datos**:

## Qué hay realmente en Neon (vía Drizzle)

Solo las tablas que definiste en `src/db/schema.ts`, que son las de NextAuth:

- `user` → **sí tiene datos personales**: `name`, `email`, `image`, `emailVerified`
- `account` → cuentas OAuth (Google, Resend), tokens de proveedor
- `session` → sesiones activas
- `verificationToken`
- `authenticator`

O sea, Neon **sí guarda datos personales** de los usuarios que entran por NextAuth (Google, Resend o credentials). Lo que no guarda es información de negocio.

## Qué hay en el PostgreSQL del backend NestJS (vía Prisma)

- `user` (un usuario distinto, el del registro con `POST /auth/register`)
- `cat`
- `zookeeper`

Eso es lo que Neon **no** tiene: gatos, zookeepers, y los usuarios creados desde el formulario de registro.

## Sobre "cargas o vistas sin autenticación"

Las páginas/vistas públicas de Next.js (por ejemplo `/login`, `/register`) no consultan Neon en absoluto; `/register` hace un `fetch` directo a NestJS. Las rutas protegidas sí pasan por `middleware.ts` → `auth()` → Neon para leer la sesión. Pero esa no es la razón de que algo esté o no en Neon.

La razón real es: **Drizzle solo apunta a las tablas de autenticación de NextAuth en Neon; Prisma apunta a todo lo demás en el PostgreSQL propio del backend.** Ninguna de las dos bases se expone al navegador: ambas se consultan solo desde servidor.

Un detalle práctico que se deriva de eso: si te registras desde `/register`, ese usuario queda en el PostgreSQL del backend, no en Neon. Solo aparecerá en Neon si luego pasa por el flujo de NextAuth (por ejemplo, login con credentials en `src/auth.ts`). Por eso podrías ver en Neon menos usuarios de los que hay en el backend.
