# Prompt 11 — Frontend: Realtime y chat (UI + SimplePeer)

**Dueño:** frontend
**Depende de:** Prompt 3 (backend valida JWT), Prompt 12 (BFF/token) y Prompt 11 backend (señalización)
**Referencias:** `../../inspiracion del proyecto/florece-app/05-frontend.md`, `06-backend.md`, `09-seguridad-privacidad-legal.md`
**Objetivo:** UI de chat/llamada 1:1 con SimplePeer/WebRTC en carga perezosa, señalización autenticada y mensajes solo P2P no persistidos; sin historial en el MVP.
**Cierre:** sin sesión no conecta; SimplePeer/UI en chunk separado; flujo de llamada/mensajes P2P probado; sin persistencia de mensajes ni `getUsers` global.

## Etapa E1 — Integración con señalización autenticada

- [ ] T1.1 Reemplazar `SocketProviders`/`context/socketPeer` que usan `frontend/server/server.mts` por conexión al servicio de señalización autenticado, con token corto vía BFF (`/api/nestjs/...`) y manejo de reconexión/expiración.
  - Verificación: sin sesión no conecta; con sesión el handshake lleva token válido; tests de reconexión/expiración.
- [ ] T1.2 Cargar `simple-peer`/`RTCPeerConnection` y la UI de chat de forma perezosa (`dynamic`/lazy) solo en la ruta de chat; sin imports estáticos en el bundle global.
  - Verificación: `npm run build` genera chunk separado; `grep` sin imports estáticos de `simple-peer` fuera de la feature.
- [ ] T1.3 Lista de contactos/online desde endpoints de Nest (consentimiento/bloqueos), nunca desde eventos globales de conectados; estados vacíos y errores claros.
  - Verificación: test con mock; no se renderizan usuarios sin consentimiento; sin `getUsers`.
  - Nota: implementado `ContactsManager` + proxy `/api/nestjs/chat/*` (directorio, contactos, consentimientos) y refresco de presencia al cambiar consentimiento; falta test automatizado (no hay runner configurado en frontend).

## Etapa E2 — Llamada y mensajes P2P

- [ ] T2.1 Flujo 1:1: invitar/aceptar/rechazar llamada, gestión de offer/answer/ICE y colgado; UI de notificación.
  - Verificación: tests con `simple-peer` mockeado; flujo completo offer → answer → conexión → cierre.
- [ ] T2.2 Mensajes por DataChannel de `simple-peer` sin persistirlos en servidor ni en logs; 1:1 MVP sin historial; bloqueo/consentimiento aplicado.
  - Verificación: revisión de código sin POST de mensajes; `grep` sin logs de contenido; tests de bloqueo.
- [ ] T2.3 Accesibilidad, disclaimer de privacidad del chat (no grabado/no almacenado) y manejo del servicio caído sin romper la app.
  - Verificación: tests de fallback y disclaimers; `npm run build` verde.

## Etapa E3 — Cierre

- [ ] T3.1 Tests de la feature y verificación manual de llamada en dos navegadores con TURN configurado.
  - Verificación: `npm test` verde; checklist de prueba manual documentado.
- [ ] T3.2 Documentar en `frontend/README.md` el chat, la carga perezosa y que no hay historial en el MVP.
  - Verificación: README actualizado.
