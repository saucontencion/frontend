# Prompt 12 — Frontend: Identidad aislada NextAuth/Neon y token BFF

**Dueño:** frontend (coordina con backend Prompt 3)
**Depende de:** Prompt 1 (base frontend)
**Referencias:** `../../inspiracion del proyecto/florece-app/04-arquitectura-general.md`, `05-frontend.md`, `06-backend.md`, `09-seguridad-privacidad-legal.md`
**Objetivo:** identidad NextAuth + Drizzle + Neon aislada en el servidor Next; el BFF valida la sesión y emite un JWT corto (`sub`, `iss`, `aud`, `exp`) para Nest, sin roles en claims; ciclo de vida de cuenta orquestado entre ambas bases.
**Cierre:** sin sesión el BFF responde 401; token con `sub` verificable por Nest; `DATABASE_URL` de Neon nunca público; allowlist y backend caído controlados; `npm run lint` y `npm run build` verdes.

## Etapa E1 — Aislamiento NextAuth/Neon

- [x] T1.1 Mantener NextAuth + Drizzle + Neon solo en servidor (`src/auth.ts`, `src/db/`, `drizzle.config.ts`); `DATABASE_URL` de Neon sólo en variables de servidor (sin `NEXT_PUBLIC_*`); sin acceso a la PostgreSQL de Nest.
  - Verificación: `grep -R "NEXT_PUBLIC_.*DATABASE\|NEXT_PUBLIC_.*NEON"` sin restos; build no expone la variable; revisión de bundle/edge.
  - Nota: `DATABASE_URL` solo en `src/db/index.ts`, `drizzle.config.ts` y `.env.example` (servidor); `src/db` y `src/auth.ts` solo se importan desde rutas/componentes de servidor; `auth.config.ts` sin DB ni providers Node (usado por middleware edge); `grep` en `.next/static` sin `DATABASE_URL`/Neon/`postgresql://`; `npm run lint` y `npm run build` (con env de servidor) verdes; `tsc --noEmit` verde.
- [x] T1.2 Exponer `session.user.id` (`sub` estable desde Neon) en el callback `session` de NextAuth; registro/login/logout/recuperación siguen en NextAuth y no se delegan a Nest.
  - Verificación: la sesión devuelve `id`; flujos de auth de NextAuth verificados manualmente sin llamadas a Nest.
  - Nota: callback `session` asigna `session.user.id = token?.sub ?? user?.id` y `src/types/next-auth.d.ts` declara `Session.user.id: string`; providers Credentials, Google y Resend definidos en `src/auth.ts`/`src/auth.config.ts`; Nest solo recibe `/auth/sync` tras autenticar (no valida credenciales ni emite sesión); `tsc --noEmit` y build verdes.
- [x] T1.3 Revisar/archivar los TODO de auth obsoletos del frontend (`authNextV5.TODO.md`, `authPendientes.TODO.md`) e indexar los vigentes en `frontend/TODO/README.md`.
  - Verificación: README sin TODO activo que contradiga NextAuth/Neon; obsoletos archivados o marcados.

## Etapa E2 — BFF emisor del token

- [x] T2.1 Reescribir `/api/nestjs/[...slugArr]/route.ts`: valida sesión con `auth()`; sin sesión → 401; firma JWT corto (~5 min) con `sub = session.user.id`, `iss`, `aud`, `exp` (HS256 con secreto compartido o RS256 con clave privada); sin `email` ni `role`; reenvía `Authorization: Bearer` a Nest.
  - Verificación: prueba manual: sin sesión 401; token decodificado tiene `sub` y no email/role; `exp` ~5 min; firma verificable con la pública/secreto de Nest.
- [x] T2.2 Allowlist de rutas y métodos permitidos (incluir `/v1/me`, consentimientos, juegos, chat; excluir auth); timeouts, manejo de backend caído con error controlado y rate limit básico.
  - Verificación: ruta no permitida 403; backend caído devuelve error controlado (prueba manual).
  - Nota: implementado con allowlist real (`cats`, `chat/*`); `me` DELETE y `me/export` GET no están en el proxy público, solo se invocan server-side desde `/api/account/*` con `callNestAsUser` (slug tipado `"me" | "me/export"`). Juegos se agregan a `ALLOWED_ROUTES` cuando existan en Nest. Nest ya valida firma HS256, `sub`, `iss` y `aud`; ver `docs/PRUEBA-CRUZADA-BFF-NEST.md`.
- [x] T2.3 Nunca reenviar cookies de sesión NextAuth a Nest ni exponer Neon al navegador; logs sin tokens ni PII sensibles.
  - Verificación: revisión de headers enviados; `grep` de logs sin token/email.
- [x] T2.4 Credencial de servicio para `POST /auth/sync`: firmar JWT interno EdDSA (`INTERNAL_JWT_PRIVATE_KEY` + `INTERNAL_JWT_KID`, TTL 30s, `scope: auth:sync`, header `Authorization: Bearer`) desde `src/lib/internal-jwt.ts`; usado en `src/auth.ts` y `src/app/api/register/route.ts`. Reemplaza `INTERNAL_SYNC_SECRET` / `x-internal-secret`.
  - Verificación: `npx tsc --noEmit` verde; `grep -R "INTERNAL_SYNC_SECRET\|x-internal-secret" src` sin resultados; detalle en `docs/JWT-INTERNO-BFF.md`.

## Etapa E3 — Ciclo de vida de cuenta entre bases

- [x] T3.1 Borrado de cuenta orquestado: Next elimina identidad/credenciales en Neon y solicita a Nest borrar/anonimizar datos de bienestar por `user_subject` (con confirmación y auditoría); la exportación combina ambas fuentes para el usuario.
  - Verificación: e2e/plan de borrado en dos bases; sin huérfanos; audit log sin PII innecesaria.
  - Nota: implementado `/api/account/export` y `/api/account/delete` (llamadas server-side tipadas a Nest `me` DELETE y `me/export` GET, fuera del proxy público), revalidación `userExists` en `/api/nestjs/*` y `/api/chat/token`, expiración de cookies de sesión al borrar, UI en `/perfil-privado`; contrato y flujo en `docs/BORRADO-EXPORTACION-CUENTA.md`. Verificado con backend mock (JWT/claims, 2xx/204, sin cookies) y `lint`/`build` verdes; el e2e real requiere que Nest implemente `DELETE /v1/me` (idempotente), `GET /v1/me/export` y rechace `sub` inexistente también para JWTs ya emitidos.
- [x] T3.2 Documentar en `frontend/README.md` el esquema de token, variables (`JWT_BFF_*`) y la frontera de identidad.
  - Verificación: README actualizado y alineado con backend Prompt 3 (variables reales: `JWT_SECRET_nest` y `NEXT_PUBLIC_BACKEND_URL`; ver `README.md`).

## Etapa E4 — Cierre

- [x] T4.1 Verificación manual del BFF (401, token correcto, expiración, allowlist) y de que Nest rechaza tokens no emitidos por el BFF.
  - Verificación: prueba cruzada ejecutada contra Nest; checklist y resultados en `docs/PRUEBA-CRUZADA-BFF-NEST.md`.
- [x] T4.2 Gate: `npm run lint` y `npm run build` verdes.
  - Verificación: ambos exit 0 (`next lint` sin warnings/errores; build compiló 17 páginas).
- [x] T4.3 Verificar que `INTERNAL_JWT_PRIVATE_KEY` no se expone al bundle cliente.
  - Verificación: `grep -R "INTERNAL_JWT_PRIVATE_KEY" .next/static` sin resultados (tampoco `JWT_SECRET_nest` ni `DATABASE_URL`).
