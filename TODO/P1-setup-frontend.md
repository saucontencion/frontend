# Prompt 1 — Frontend: Scaffolding y base limpia

**Dueño:** frontend
**Depende de:** nada
**Referencias:** `../../inspiracion del proyecto/florece-app/04-arquitectura-general.md`, `05-frontend.md`, `../../prompts_desarrollo fronend y backend.md`
**Objetivo:** base Next.js de Florece con identidad aislada en Neon (NextAuth + Drizzle, solo servidor) y stack UI/validación listo, sin acceso a la BD de bienestar del backend.
**Cierre:** `npm run lint` y `npm run build` verdes; `DATABASE_URL` de Neon solo en servidor y ninguna conexión a la PostgreSQL del backend.

## Etapa E1 — Dependencias y estructura

- [x] T1.1 Añadir/configurar Tailwind CSS, Lucide Icons, React Hook Form y Zod (si faltan).
  - Verificación: `package.json` los incluye; una página de prueba compila con Tailwind; `npm run build` exit 0.
  - Implementado: Tailwind CSS 3.4 (compatible con Next 15.2.8), `postcss.config.js`, `tailwind.config.ts` con `preflight: false` para preservar Bootstrap/`globals.css`, directivas en `src/app/globals.css`; Lucide, React Hook Form y Zod en `package.json`; prueba en `src/app/tailwind-check/page.tsx` + `src/components/ui/TailwindProbe.tsx`.
- [x] T1.2 Configurar alias `@/` y estructura `src/app`, `src/components`, `src/lib`.
  - Verificación: import con `@/` compila; `tsconfig.json` sin errores.

## Etapa E2 — Cliente API y frontera de datos

- [ ] T2.1 Definir cliente/fetch central contra `NEXT_PUBLIC_BACKEND_URL` con manejo de errores y cookies httpOnly.
  - Verificación: proxy/route handler devuelve datos de `/api/v1/health` (prueba manual).
  - Implementado parcial: `src/lib/api-client.ts` centraliza fetch al BFF `/api/nestjs/*` con `credentials: "include"` (cookie httpOnly de sesión), timeout, `ApiError` consistente y helpers `nestApi`; usado en `ContactsManager` y `dashboard`.
  - **Bloqueo verificación (2027-01-01):** el backend Nest accesible en `http://localhost:8001` no expone `/api/v1/health` (responde `404 {"message":"Cannot GET /api/v1/health",...}`; rutas mapeadas en logs: `cats`, `zoo`, `auth`, `users`, `chat`). No existe el endpoint, por lo que no se agregó a la allowlist del BFF ni se simuló la prueba manual. T2.1 queda abierta hasta que Nest implemente `/api/v1/health`.
- [x] T2.2 Mantener la identidad aislada en el frontend: NextAuth + Drizzle + Neon solo en servidor (`src/db/`, `drizzle.config.ts`, adapter de NextAuth). `DATABASE_URL` de Neon únicamente en variables de servidor; nunca `NEXT_PUBLIC_*` ni accesible desde el navegador o Nest. Sin conexión a la PostgreSQL de bienestar del backend.
  - Verificación: `grep -R "NEXT_PUBLIC_.*DATABASE\|NEXT_PUBLIC_.*NEON"` sin restos; `DATABASE_URL` solo en código de servidor y `.env.example` (sin prefijo público); `npm run build` exit 0.
- [x] T2.3 Base del BFF de servicio: el route handler `/api/nestjs/[...slug]` valida la sesión NextAuth y emite un JWT corto firmado (`sub`, `exp` ~5 min) para Nest. Detalle completo (claims `iss`/`aud`, allowlist, borrado/exportación) en **P12**.
  - Verificación: request autenticado llega a Nest con `Authorization` firmado y `sub`; request sin sesión → 401.
- [x] T2.4 Indexar en `TODO/README.md` los TODO activos de auth (NextAuth/Neon) y archivar los que contradigan la arquitectura vigente (ver **P12** T1.3).
  - Verificación: `README.md` lista los TODO de auth vigentes; no hay instrucciones activas de login/signup o identidad en Nest.

## Etapa E3 — Cierre

- [x] T3.1 Actualizar `frontend/README.md` con stack, comandos y la frontera: identidad aislada en Neon (NextAuth + Drizzle), BFF emite token corto a Nest, sin acceso a la PostgreSQL del backend.
  - Verificación: README refleja estructura real y la frontera de datos.
- [x] T3.2 Gate: `npm run lint` y `npm run build` verdes.
