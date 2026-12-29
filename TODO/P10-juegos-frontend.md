# Prompt 10 — Frontend: Juegos

**Dueño:** frontend
**Depende de:** Prompt 5 (UI base), Prompt 0 (contratos/dominio), Prompt 12 (BFF/token) y Prompt 9 (API de juegos)
**Referencias:** `../../inspiracion del proyecto/florece-app/03-usuarios-y-requisitos.md`, `05-frontend.md`, `08-contenido-y-gobernanza-clinica.md`
**Objetivo:** feature aislada de juegos con rutas lazy; invitado juega en el navegador sin persistencia ni autoridad; autenticado guarda historial solo vía API con recálculo en servidor y claim al registrarse.
**Cierre:** build verde; juego invitado sin escrituras al servidor; flujo autenticado y claim contra la API verificados manualmente; bundle dividido.

## Etapa E1 — Feature aislada y rutas

- [ ] T1.1 Crear `frontend/src/features/games` (componentes, hooks, estado) y rutas `/juegos`, `/juegos/[slug]` con carga perezosa (`dynamic`/lazy) sin contaminar el bundle principal; enlaces desde la navegación.
  - Verificación: `npm run build` genera chunk separado; navegación funciona.
- [ ] T1.2 Consumir el catálogo público (`GET /v1/games`) con caché; la ruta funciona sin sesión.
  - Verificación: sin sesión muestra catálogo y permite jugar (prueba manual).

## Etapa E2 — Juego invitado efímero

- [ ] T2.1 Generar semilla aleatoria y puntaje en el navegador solo para UI; estado efímero en memoria/sessionStorage; sin enviar datos personales ni crear historial en servidor.
  - Verificación: partida completa sin requests de escritura (pestaña Network); recargar pierde el estado; `grep` sin persistencia de invitado.
- [ ] T2.2 Importar reglas puras de juego desde `packages/domain`; el cliente no define scoring duplicado ni lo trata como autoritativo.
  - Verificación: imports desde el paquete; el score mostrado es presentacional.
- [ ] T2.3 Límites clínicos: disclaimers no diagnóstico, contenido sin terminología DSM-5 y acceso a recursos de crisis en <= 2 clics.
  - Verificación: revisión manual de disclaimer/enlace de crisis y de textos.

## Etapa E3 — Autenticado y claim

- [ ] T3.1 Con sesión NextAuth, usar el BFF `/api/nestjs/...` para `POST /v1/games/:id/sessions`, enviar lotes por `PATCH /v1/game-sessions/:id` y completar con `POST /v1/game-sessions/:id/complete`; el resultado mostrado es el que devuelve Nest.
  - Verificación: prueba manual contra la API; sin sesión 401 → invita a login; prevalece el score del servidor.
- [ ] T3.2 Tras registro/login, ofrecer reclamar la partida de invitado (`POST /v1/games/sessions/claim` con `Idempotency-Key` generada en cliente); una sola vez y reintento idempotente.
  - Verificación: revisión manual de claim con clave estable; reintento no duplica; si falla se conserva el estado local.
- [ ] T3.3 Manejo de backend caído/timeout: el juego invitado sigue operativo; los flujos persistidos muestran error claro sin bloquear la app.
  - Verificación: con backend caído/timeout muestra fallback (revisión manual); error boundary aislado en la feature.

## Etapa E4 — Cierre

- [ ] T4.1 Verificación manual de los flujos invitado y autenticado.
  - Verificación: `npm run build` verde; checklist manual documentado.
- [ ] T4.2 Documentar en `frontend/README.md` la feature de juegos, límites del invitado y contrato con la API.
  - Verificación: README actualizado.
