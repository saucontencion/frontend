# Prompt 12 — Frontend: Identidad aislada NextAuth/Neon y token BFF

**Dueño:** frontend (coordina con backend Prompt 3)
**Depende de:** Prompt 1 (base frontend)
**Referencias:** `../../inspiracion del proyecto/florece-app/04-arquitectura-general.md`, `05-frontend.md`, `06-backend.md`, `09-seguridad-privacidad-legal.md`
**Objetivo:** identidad NextAuth + Drizzle + Neon aislada en el servidor Next; el BFF valida la sesión y emite un JWT corto (`sub`, `iss`, `aud`, `exp`) para Nest, sin roles en claims; ciclo de vida de cuenta orquestado entre ambas bases.
**Cierre:** sin sesión el BFF responde 401; token con `sub` verificable por Nest; `DATABASE_URL` de Neon nunca público; allowlist y backend caído controlados; tests verdes.

## Etapa E1 — Aislamiento NextAuth/Neon

- [ ] T1.1 Mantener NextAuth + Drizzle + Neon solo en servidor (`src/auth.ts`, `src/db/`, `drizzle.config.ts`); `DATABASE_URL` de Neon sólo en variables de servidor (sin `NEXT_PUBLIC_*`); sin acceso a la PostgreSQL de Nest.
  - Verificación: `grep -R "NEXT_PUBLIC_.*DATABASE\|NEXT_PUBLIC_.*NEON"` sin restos; build no expone la variable; revisión de bundle/edge.
- [ ] T1.2 Exponer `session.user.id` (`sub` estable desde Neon) en el callback `session` de NextAuth; registro/login/logout/recuperación siguen en NextAuth y no se delegan a Nest.
  - Verificación: test de sesión devuelve `id`; flujos de auth de NextAuth verdes sin llamadas a Nest.
- [ ] T1.3 Revisar/archivar los TODO de auth obsoletos del frontend (`authNextV5.TODO.md`, `authPendientes.TODO.md`) e indexar los vigentes en `frontend/TODO/README.md`.
  - Verificación: README sin TODO activo que contradiga NextAuth/Neon; obsoletos archivados o marcados.

## Etapa E2 — BFF emisor del token

- [ ] T2.1 Reescribir `/api/nestjs/[...slugArr]/route.ts`: valida sesión con `auth()`; sin sesión → 401; firma JWT corto (~5 min) con `sub = session.user.id`, `iss`, `aud`, `exp` (HS256 con secreto compartido o RS256 con clave privada); sin `email` ni `role`; reenvía `Authorization: Bearer` a Nest.
  - Verificación: tests: sin sesión 401; token decodificado tiene `sub` y no email/role; `exp` ~5 min; firma verificable con la pública/secreto de Nest.
- [ ] T2.2 Allowlist de rutas y métodos permitidos (incluir `/v1/me`, consentimientos, juegos, chat; excluir auth); timeouts, manejo de backend caído con error controlado y rate limit básico.
  - Verificación: ruta no permitida 403; backend caído devuelve error controlado; tests.
- [ ] T2.3 Nunca reenviar cookies de sesión NextAuth a Nest ni exponer Neon al navegador; logs sin tokens ni PII sensibles.
  - Verificación: revisión de headers enviados; `grep` de logs sin token/email.
- [x] T2.4 Credencial de servicio para `POST /auth/sync`: firmar JWT interno EdDSA (`INTERNAL_JWT_PRIVATE_KEY` + `INTERNAL_JWT_KID`, TTL 30s, `scope: auth:sync`, header `Authorization: Bearer`) desde `src/app/lib/internal-jwt.ts`; usado en `src/auth.ts` y `src/app/api/register/route.ts`. Reemplaza `INTERNAL_SYNC_SECRET` / `x-internal-secret`.
  - Verificación: `npx tsc --noEmit` verde; `grep -R "INTERNAL_SYNC_SECRET\|x-internal-secret" src` sin resultados; detalle en `docs/JWT-INTERNO-BFF.md`.

## Etapa E3 — Ciclo de vida de cuenta entre bases

- [ ] T3.1 Borrado de cuenta orquestado: Next elimina identidad/credenciales en Neon y solicita a Nest borrar/anonimizar datos de bienestar por `user_subject` (con confirmación y auditoría); la exportación combina ambas fuentes para el usuario.
  - Verificación: e2e/plan de borrado en dos bases; sin huérfanos; audit log sin PII innecesaria.
- [ ] T3.2 Documentar en `frontend/README.md` el esquema de token, variables (`JWT_BFF_*`) y la frontera de identidad.
  - Verificación: README actualizado y alineado con backend Prompt 3.

## Etapa E4 — Cierre

- [ ] T4.1 Tests unitarios/e2e del BFF (401, token correcto, expiración, allowlist) y verificación de que Nest rechaza tokens no emitidos por el BFF.
  - Verificación: `npm test` verde; prueba cruzada con Nest.
- [ ] T4.2 Gate: `npm run lint` y `npm run build` verdes.
  - Verificación: ambos exit 0.
- [ ] T4.3 Tests del firmante JWT interno (`src/app/lib/internal-jwt.ts`): claims, TTL 30s y firma EdDSA verificable con la pública; depende del runner de tests del frontend (P1 T1.3).
  - Verificación: test verde tras configurar runner; no expone `INTERNAL_JWT_PRIVATE_KEY` al bundle cliente (`grep -R "INTERNAL_JWT_PRIVATE_KEY" .next/static` sin resultados).
