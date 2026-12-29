# Frontend (Next.js + Auth.js)

Frontend Next.js con autenticación (credenciales, Google y Resend/magic link) contra un backend NestJS.

## Bases de datos (regla obligatoria)

Este repo usa **Neon/PostgreSQL solo para NextAuth/Auth.js** (`user`, `account`, `session`, `verificationToken`).
La base de negocio del backend (NestJS) vive en su **PostgreSQL propio con Prisma** (`user` con password/rol heredado, `cat`, `zookeeper`); es otra base con otro `DATABASE_URL`.

No mezclar tablas ni apuntar un ORM a la base equivocada. Ver [`docs/BASES-DE-DATOS.md`](docs/BASES-DE-DATOS.md).

## Inicio rápido

```bash
cp .env.example .env.local
npm install
npm run dev
```

El backend NestJS debe estar corriendo y compartir la clave pública Ed25519 (`INTERNAL_JWT_PUBLIC_KEYS`) y `JWT_SECRET`.
El frontend firma el JWT interno con `INTERNAL_JWT_PRIVATE_KEY` + `INTERNAL_JWT_KID`. Detalle (claims, variables, rotación y verificación): [`docs/JWT-INTERNO-BFF.md`](docs/JWT-INTERNO-BFF.md).

## Chat

En `/chat` la sección de contactos usa el proxy BFF `/api/nestjs/chat/*` para listar usuarios, agregar contactos y gestionar consentimientos; la presencia y la señalización solo se habilitan entre pares con consentimiento mutuo y sin bloqueo. Los mensajes son P2P (SimplePeer) y no se persisten.
