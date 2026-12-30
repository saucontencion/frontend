# Prompt 0 — Frontera Frontend/Backend, dominio y contratos (frontend)

**Dueño:** frontend (compartido con backend)
**Depende de:** nada
**Referencias:** `../../inspiracion del proyecto/florece-app/04-arquitectura-general.md`, `05-frontend.md`, `07-datos-y-api.md`, `09-seguridad-privacidad-legal.md`
**Objetivo:** fijar la frontera desde el frontend, consumir reglas/contratos compartidos y evitar que Next.js acceda a la BD de bienestar o duplique lógica de negocio.
**Cierre:** frontera documentada; frontend consume `packages/domain` y `packages/contracts`; sin conexión a PostgreSQL de Nest ni reglas de negocio duplicadas.

## Etapa E1 — Frontera y datos

- [x] T1.1 Documentar que NextAuth + Drizzle + Neon viven solo en el servidor Next (`src/db/`, `src/auth.ts`) y que el frontend nunca accede a la PostgreSQL de bienestar del backend; la API se consume por el BFF con JWT corto.
  - Verificación: `frontend/README.md` describe la frontera; `grep` sin `DATABASE_URL` de Nest ni conexiones directas a PostgreSQL del backend.
- [ ] T1.2 Documentar la regla invitado vs autenticado en el frontend: catálogo público; juego en navegador con semilla/puntaje efímeros; sin scoring autoritativo en cliente; persistencia solo vía BFF autenticado; claim al registrarse.
  - Verificación: resumen en README/contratos; revisión contra `frontend/TODO/P10`.
- [ ] T1.3 Documentar realtime/chat en el frontend: UI y `simple-peer` en carga perezosa; señalización autenticada vía JWT del BFF; mensajes solo P2P no persistidos.
  - Verificación: resumen en README; revisión contra `frontend/TODO/P11`.

## Etapa E2 — Contratos y dominio compartidos

- [ ] T2.1 Consumir `packages/domain` para reglas puras compartidas (scoring de juegos/fortalezas) sin reimplementarlas en el navegador.
  - Verificación: imports desde el paquete; `grep` sin copias locales de reglas.
- [ ] T2.2 Consumir `packages/contracts` (Zod/OpenAPI) para validar formularios y respuestas de la API; no definir tipos duplicados.
  - Verificación: build compila con tipos generados; validación manual de formularios.
- [ ] T2.3 Definir el manejo de errores/backend caído en el cliente BFF (timeouts, mensajes claros, la parte invitado sigue operativa).
  - Verificación: con fetch rechazado/timeout la UI muestra fallback sin romperse.

## Cierre de etapa

- [x] Gate: `npm run lint` y `npm run build` verdes; sin acceso cruzado a BD ni lógica de negocio duplicada.
