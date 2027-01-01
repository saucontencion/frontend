# Prompt 0 — Frontera Frontend/Backend, dominio y contratos (frontend)

**Dueño:** frontend (compartido con backend)
**Depende de:** nada
**Referencias:** `../../inspiracion del proyecto/florece-app/04-arquitectura-general.md`, `05-frontend.md`, `07-datos-y-api.md`, `09-seguridad-privacidad-legal.md`
**Objetivo:** fijar la frontera desde el frontend, consumir reglas/contratos compartidos y evitar que Next.js acceda a la BD de bienestar o duplique lógica de negocio.
**Cierre:** frontera documentada; frontend consume `packages/domain` y `packages/contracts`; sin conexión a PostgreSQL de Nest ni reglas de negocio duplicadas.

## Etapa E1 — Frontera y datos

- [x] T1.1 Documentar que NextAuth + Drizzle + Neon viven solo en el servidor Next (`src/db/`, `src/auth.ts`) y que el frontend nunca accede a la PostgreSQL de bienestar del backend; la API se consume por el BFF con JWT corto.
  - Verificación: `frontend/README.md` describe la frontera; `grep` sin `DATABASE_URL` de Nest ni conexiones directas a PostgreSQL del backend.
- [x] T1.2 Documentar la regla invitado vs autenticado en el frontend: catálogo público; juego en navegador con semilla/puntaje efímeros; sin scoring autoritativo en cliente; persistencia solo vía BFF autenticado; claim al registrarse.
  - Verificación: resumen en README/contratos; revisión contra `frontend/TODO/P10`.
  - Nota: documentado en `README.md` (sección «Juegos: invitado vs autenticado») y `docs/frontera.md` (tabla de contrato). Revisado contra `TODO/P10-juegos-frontend.md`: P10 sigue sin implementar (`src/features/games`, rutas y catálogo público no existen); el contrato queda fijado para P10 T1.2/T2.1/T2.2/T3.1/T3.2. Ojo: el proxy `/api/nestjs/*` y el middleware hoy exigen sesión, por lo que P10 deberá agregar una lectura pública con caché para el catálogo (y no reutilizar el proxy autenticado).
- [x] T1.3 Documentar realtime/chat en el frontend: UI y `simple-peer` en carga perezosa; señalización autenticada vía JWT del BFF; mensajes solo P2P no persistidos.
  - Verificación: resumen en README; revisión contra `frontend/TODO/P11`.
  - Nota: documentado en `README.md` (sección «Chat y realtime (P11)») y `docs/frontera.md`. Revisado contra `TODO/P11-realtime-chat-ui.md`: coincide con T1.1, T1.2, T1.3, T2.3 y T3.2 (carga perezosa de UI y `simple-peer`, token `/api/chat/token` con JWT corto del BFF, sin `server/server.mts`, DataChannel sin historial ni POST de mensajes). En P11 quedan abiertas solo las pruebas manuales en dos navegadores con TURN (T2.1, T2.2, T3.1).

## Etapa E2 — Contratos y dominio compartidos

- [ ] T2.1 Consumir `packages/domain` para reglas puras compartidas (scoring de juegos/fortalezas) sin reimplementarlas en el navegador.
  - Verificación: imports desde el paquete; `grep` sin copias locales de reglas.
  - Nota (bloqueada, no marcada): `packages/domain` no existe en el workspace `/tmp/opencode/wt-p0` (no hay carpeta `packages/` ni configuración `workspaces` en `package.json`; ninguna dependencia workspace/publicada está instalada). No hay paquete desde el cual importar reglas puras, por lo que no se puede cumplir «imports desde el paquete» ni evitar copias locales hasta que se cree/incorpore el paquete compartido. Desbloqueo: agregar `packages/domain` al workspace (o dependencia publicada) y luego migrar scoring.
- [ ] T2.2 Consumir `packages/contracts` (Zod/OpenAPI) para validar formularios y respuestas de la API; no definir tipos duplicados.
  - Verificación: build compila con tipos generados; validación manual de formularios.
  - Nota (bloqueada, no marcada): `packages/contracts` no existe en el workspace (misma ausencia de `packages/`/workspaces); tampoco hay esquemas Zod generados ni tipos/OpenAPI compartidos. Los tipos actuales son locales (p. ej. `DirectoryUser`/`Contact`/`Consent` en `src/components/simple-peer/ContactsManager.tsx`) y los formularios validan con Zod local; no es posible consumir contratos inexistentes ni verificar «build compila con tipos generados» hasta incorporar el paquete compartido.
- [x] T2.3 Definir el manejo de errores/backend caído en el cliente BFF (timeouts, mensajes claros, la parte invitado sigue operativa).
  - Verificación: con fetch rechazado/timeout la UI muestra fallback sin romperse.
  - Nota: documentado en `README.md` (sección «Errores del cliente BFF y backend caído») y `docs/frontera.md`. `src/lib/api-client.ts` usa `AbortController` (timeout 15 s) y normaliza en `ApiError` (timeout 408, red caída 0, HTTP con `Retry-After`); el proxy corta a 10 s (504/502). Verificado con `npm run verify:api-client` (script `scripts/verify-api-client.mjs`: timeout, fetch rechazado, 504, 429 y fallback estático de `ContactsManager`/`dashboard`) + `npm run lint` + `npm run build`. Honestidad: la UI de juegos invitado aún no existe (P10 pendiente), así que la operatividad del invitado se verifica por diseño (no depende del BFF) pero su prueba end-to-end queda en P10 T3.3.

## Cierre de etapa

- [x] Gate: `npm run lint` y `npm run build` verdes; sin acceso cruzado a BD ni lógica de negocio duplicada.
