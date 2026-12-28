# Frontend (Next.js + Auth.js)

Frontend Next.js con autenticación (credenciales, Google y Resend/magic link) contra un backend NestJS.

## Bases de datos (regla obligatoria)

Este repo usa **Neon/PostgreSQL solo para NextAuth/Auth.js** (`user`, `account`, `session`, `verificationToken`).
La base de negocio y credenciales (`user` con password/rol, `cat`, `zookeeper`) vive en **SQLite del backend NestJS**.

No mezclar tablas ni apuntar un ORM a la base equivocada. Ver [`docs/BASES-DE-DATOS.md`](docs/BASES-DE-DATOS.md).

## Inicio rápido

```bash
cp .env.example .env.local
npm install
npm run dev
```

El backend NestJS debe estar corriendo y compartir `INTERNAL_SYNC_SECRET` y `JWT_SECRET`.
