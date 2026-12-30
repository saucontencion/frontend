# TODO Frontend — orden de ejecución

Implementación activa: `/home/enoc/Documentos/frontend`.
Referencia de contenido: `/home/enoc/Documentos/inspiracion del proyecto/florece-app/` (solo lectura).
El contenido de inspiración se convierte en pantallas/componentes en `frontend/`; nunca se implementa código en la carpeta de inspiración.

| Orden | Archivo | Prompt |
|---|---|---|
| 0 | [P0-frontera-contratos.md](P0-frontera-contratos.md) | 0 — Frontera y contratos (frontend) |
| 1 | [P1-setup-frontend.md](P1-setup-frontend.md) | 1 — Scaffolding y base frontend |
| 2 | [P5-design-system-layouts.md](P5-design-system-layouts.md) | 5 — Design system, componentes base y layouts |
| 3 | [P6-onboarding-evaluacion-perfil.md](P6-onboarding-evaluacion-perfil.md) | 6 — Onboarding, evaluación y perfil |
| 4 | [P7-hoy-biblioteca-ejecucion.md](P7-hoy-biblioteca-ejecucion.md) | 7 — Hoy, biblioteca y ejecución |
| 5 | [P8-seguridad-crisis-ui.md](P8-seguridad-crisis-ui.md) | 8 — Seguridad y crisis (UI) |
| 6 | [P10-juegos-frontend.md](P10-juegos-frontend.md) | 10 — Juegos (UI) |
| 7 | [P11-realtime-chat-ui.md](P11-realtime-chat-ui.md) | 11 — Realtime/chat (UI) |
| 8 | [P12-auth-aislada-token-bff.md](P12-auth-aislada-token-bff.md) | 12 — Identidad aislada y token BFF |

## Archivo histórico

TODOs obsoletos archivados en `TODO/archive/`: `authPendientes.TODO.md` (login/verificación contra Nest, superado por NextAuth/Neon; ver P12). Los antiguos `authNextV5.TODO.md`, `ChatWebsocket.TODO.md`, `Webrtc.TODO` y `enbelleciendo.md` se eliminaron en el commit `ce02e69` por estar obsoletos. No hay TODO activo de auth fuera del flujo numerado.

## Reglas

- Marcar `- [ ]` → `- [x]` solo cuando la verificación de la tarea pase.
- Hacer una tarea por sesión/commit; no avanzar de etapa sin cerrar su gate.
- Next.js es dueño de la identidad (NextAuth + Drizzle + Neon, solo en servidor) y no accede a la base PostgreSQL de bienestar del backend. Consume la API vía BFF (`NEXT_PUBLIC_BACKEND_URL`); el BFF valida la sesión NextAuth y emite un JWT corto firmado para Nest (`sub`, `iss`, `aud`, `exp`; sin roles ni email en claims).
- Llamadas internas BFF → Nest (`POST /auth/sync`): JWT asimétrico EdDSA de 30s firmado con `INTERNAL_JWT_PRIVATE_KEY` + `INTERNAL_JWT_KID` (`src/app/lib/internal-jwt.ts`); ver `docs/JWT-INTERNO-BFF.md`.
- Juegos (P10): invitado juega efímero en el navegador sin persistencia ni scoring autoritativo; autenticado guarda vía API; claim con `Idempotency-Key` al registrarse.
- Realtime/chat (P11): `simple-peer` y UI en carga perezosa; señalización autenticada (no `server/server.mts` sin auth); mensajes solo P2P no persistidos.
- P12 es el detalle de `P1` T2.3/T2.4 (token BFF, aislamiento de Neon); P1 solo deja la base.
- Antes de cerrar una etapa: `npm run lint` y `npm run build` desde `frontend/`.
- Prompt 7 depende de que Prompt 4.5 (backend) esté cerrado.
