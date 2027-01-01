# Prompt 11 — Frontend: Realtime y chat (UI + SimplePeer)

**Dueño:** frontend
**Depende de:** Prompt 3 (backend valida JWT), Prompt 12 (BFF/token) y Prompt 11 backend (señalización)
**Referencias:** `../../inspiracion del proyecto/florece-app/05-frontend.md`, `06-backend.md`, `09-seguridad-privacidad-legal.md`
**Objetivo:** UI de chat/llamada 1:1 con SimplePeer/WebRTC en carga perezosa, señalización autenticada y mensajes solo P2P no persistidos; sin historial en el MVP.
**Cierre:** sin sesión no conecta; SimplePeer/UI en chunk separado; flujo de llamada/mensajes P2P probado; sin persistencia de mensajes ni `getUsers` global.

## Etapa E1 — Integración con señalización autenticada

- [x] T1.1 Reemplazar `SocketProviders`/`context/socketPeer` que usan `frontend/server/server.mts` por conexión al servicio de señalización autenticado, con token corto vía BFF (`/api/nestjs/...`) y manejo de reconexión/expiración.
  - Verificación: sin sesión no conecta; con sesión el handshake lleva token válido; revisión manual de reconexión/expiración.
  - Nota: `socketPeer` obtiene el token en `/api/chat/token`, programa renovación antes de `exp` (margen 30 s), renueva y actualiza `socket.auth` ante `connect_error` con backoff antes de reconectar, y si recibe 401/403 corta reconexión sin romper la app. `simple-peer` sigue en import dinámico.
- [x] T1.2 Cargar `simple-peer`/`RTCPeerConnection` y la UI de chat de forma perezosa (`dynamic`/lazy) solo en la ruta de chat; sin imports estáticos en el bundle global.
  - Verificación: `npm run build` genera chunk separado; `grep` sin imports estáticos de `simple-peer` fuera de la feature.
  - Nota: build OK; `/chat` carga `ChatFeature` con `dynamic(..., { ssr: false })` y `simple-peer` en import dinámico dentro de `socketPeer`. Chunks separados generados (UI de chat y peer/WebRTC); `grep` solo encuentra `import type` de `simple-peer`.
- [x] T1.3 Lista de contactos/online desde endpoints de Nest (consentimiento/bloqueos), nunca desde eventos globales de conectados; estados vacíos y errores claros.
  - Verificación: revisión manual; no se renderizan usuarios sin consentimiento; sin `getUsers`.
  - Nota: `ContactsManager` + proxy `/api/nestjs/chat/*` (directorio, contactos, consentimientos) y refresco de presencia al cambiar consentimiento. La presencia es autorizada por socket: el gateway de Nest emite `getUsers` al socket autenticado filtrado por consentimiento mutuo/bloqueo; no hay `getUsers` global ni se renderizan usuarios en línea sin consentimiento.

## Etapa E2 — Llamada y mensajes P2P

- [ ] T2.1 Flujo 1:1: invitar/aceptar/rechazar llamada, gestión de offer/answer/ICE y colgado; UI de notificación.
  - Verificación: prueba manual en dos navegadores: flujo completo offer → answer → conexión → cierre.
  - Nota: pendiente de prueba manual en dos navegadores (bloqueada por falta de TURN en `.env.local`).
- [ ] T2.2 Mensajes por DataChannel de `simple-peer` sin persistirlos en servidor ni en logs; 1:1 MVP sin historial; bloqueo/consentimiento aplicado.
  - Verificación: revisión de código sin POST de mensajes; `grep` sin logs de contenido; prueba manual con bloqueo/consentimiento.
  - Nota: pendiente de prueba manual con bloqueo/consentimiento en dos navegadores (bloqueada por falta de TURN en `.env.local`).
- [x] T2.3 Accesibilidad, disclaimer de privacidad del chat (no grabado/no almacenado) y manejo del servicio caído sin romper la app.
  - Verificación: revisión manual de fallback con servicio caído y de disclaimers; `npm run build` verde.
  - Nota: disclaimer visible y accesible (`role="note"` + `aria-label`) en `Chat.tsx`: mensajes P2P no grabados/almacenados y sin historial. Se mantienen fallback de error de carga y `ChatErrorBoundary`; `npm run build` y `npm run lint` verdes.

## Etapa E3 — Cierre

- [ ] T3.1 Verificación manual de llamada y mensajes en dos navegadores con TURN configurado.
  - Verificación: checklist de prueba manual documentado.
  - Nota: pendiente/bloqueada: no hay TURN configurado en `.env.local` (`NEXT_PUBLIC_TURN_URLS=""`); requiere prueba manual en dos navegadores.
- [x] T3.2 Documentar en `frontend/README.md` el chat, la carga perezosa y que no hay historial en el MVP.
  - Verificación: README actualizado.
  - Nota: `README.md` documenta chat P2P, carga perezosa en `/chat` y ausencia de historial/persistencia en el MVP.
