# Frontera Frontend / Backend

**Frontera** = la regla de propiedad que define qué es dueño de cada lado y qué puede tocar cada uno. No es una línea física.

- **Next** es dueño de **identidad** (NextAuth + Drizzle + Neon) y de la **presentación**.
- **Nest + Postgres** es dueño de la **verdad del negocio** (validación, permisos, historial, progreso, consentimientos).

> Regla corta:
> **Neon = quién sos. Navegador = lo que estás haciendo ahora. Next = cómo se ve y se pide. Nest = qué es verdad. CDN = bytes y caché.**

## Los 3 puntos de lo que llamamos "frontend" (+2 capas de apoyo)

| Punto | Dueño de | Persiste |
|---|---|---|
| **Navegador** | ejecución efímera del juego (render, input, estado en curso) | nada (localStorage solo para UI) |
| **Servidor Next (BFF + auth)** | sesión, proxy, SSR, caché de lectura | nada propio salvo auth |
| **Neon** | identidad | solo tablas Auth.js + preferencias UI |
| *Object storage + CDN* | binarios (imágenes, videos) | archivos; en BD solo la URL |
| **Nest + Postgres** | negocio | todo lo demás |

## Qué va en cada lado

### Next/Neon — Identidad (no es negocio)
- Registro/login, email, hash de contraseña (`user.passwordHash`), verificación y cambio de contraseña
- Sesión JWT de NextAuth (`session: { strategy: "jwt" }`; no hay tabla `session`)
- Tablas: `user`, `account`, `verificationToken` (Auth.js/Drizzle)
- Opcional: `user_preferences` (tema, idioma, notificaciones UI) — **nunca** algo que altere reglas de juego
- Nest **no** guarda contraseñas ni expone login/register/set-password: solo `POST /auth/sync` (sub + nombre + email de contacto, con JWT interno EdDSA (`Authorization: Bearer`)) para crear el usuario de negocio

### Navegador — Ejecución efímera
- Render, input, estado de la partida en curso
- Puede calcular un puntaje tentativo para mostrar, pero **Nest lo recalcula**
- Nunca ve credenciales de Postgres ni de Nest

### Nest/Postgres — Negocio
- Historial de partidas: resultados, eventos, fechas
- Progreso: niveles, estado del jugador, logros/trofeos/rol
- Puntajes validados y recalculados por Nest (nunca confiando en el cliente)
- Consentimientos
- Permisos / autorización de cada operación
- Reglas y validación autoritativa del juego
- Chat / signaling: autorización de conexiones y mensajes

### Object storage + CDN
- Imágenes, videos (reels), logos de marca
- En Postgres/Neon solo se guarda la URL/referencia

## El puente: BFF

`src/app/api/nestjs/[...slugArr]/route.ts`

1. Next valida la sesión con NextAuth → obtiene un `sub` opaco (`session.user.id` = `user.id` de Neon).
2. Lo reenvía a Nest con credencial de servicio: JWT firmado `{ sub }` (`JWT_SECRET_nest`) para APIs de usuario, o JWT interno EdDSA (`INTERNAL_JWT_PRIVATE_KEY`, scope `auth:sync`) para `/auth/sync`.
3. Nest confía en ese `sub` **solo si viene del BFF**, no del navegador; resuelve id interno y rol desde su BD.
4. `sub` = ID sin email ni contraseña. Es el único dato que identifica; el alta interna envía `sub` + `name` + `email` (solo contacto). El email no viaja en el JWT del BFF ni en grants, y nunca se envía hash ni contraseña.

## Features y dueño

| Feature | ¿Negocio? | Dónde va |
|---|---|---|
| Registro/login/sesión | No (identidad) | Neon (Auth.js) |
| Tema, idioma, sonido | No (UI) | `user_preferences` o localStorage |
| Avatar/nickname básico | Identidad | Next/Neon para mostrarlo; si sale en ranking → canon en Nest |
| Historial, progreso, puntajes | Sí | Nest/Postgres |
| Trofeos / logros / rol | Sí (los otorga el juego) | Nest/Postgres |
| Dashboard de usuario | Render | Next lo pinta, datos de Nest |
| Perfil público / ranking | Sí | Nest (lectura pública + caché de Next) |
| Chats grupales públicos | Sí (+ moderación) | Nest (WS + Postgres) |
| Reels/videos salud mental | Sí (+ moderación) | Metadata en Nest, archivo en R2/S3/CDN |
| Logo, marca, textos de empresa | No (estático) | repo / CDN / CMS, ni Neon ni Nest |

## Lo que NO va en Neon

Historial, progreso, puntajes, logros, consentimientos, permisos, chats, contenido de reels, rankings.

> Neon **no** es "la base de datos del frontend" para aliviar Postgres: es la base de **auth**. Duplicar negocio ahí crea dos verdades y rompe la frontera.

## Operación de Neon (para aguantar volumen)

- **Sesiones en JWT**, no en BD (`session: { strategy: "jwt" }` en NextAuth, ya implementado): validar sesión no toca Neon en cada request; solo login/registro/verificación lo hacen. No existe tabla `session` (se eliminó del esquema y de Neon).
- **Limpieza**: `verificationTokens` vencidos crecen indefinidamente. Programar un **cron** (o job en el BFF) que borre expirados e indexar `expires` / `identifier`.
- **Pooling**: usar el pooler de Neon (o PgBouncer) con el driver serverless; nunca abrir conexiones por request.

Con esto, el pico de auth cae casi todo en Next (CPU), no en Neon (I/O).

## Lectura rápida sin romper la frontera

- **Nest** expone endpoints públicos (perfiles, reels, chats): la verdad sigue en Nest.
- **Next** los consume por el BFF y cachea con `revalidate` / ISR / CDN; el navegador cachea con SWR o React Query.
- Binarios → object storage + CDN.
- Si hace falta escala de lectura de negocio → **réplica de lectura en Nest**, no Neon.

## Zonas grises (criterio)

| Dato | Dueño | Por qué |
|---|---|---|
| Tema, idioma, sonido (UI) | Next / localStorage | No afecta la verdad del juego |
| Dificultad, modos, reglas | Nest | Afecta gameplay |
| Nickname/avatar básico | Next (identidad) | Display |
| Nickname en ranking/logros | Nest | Es negocio público |
| Rate limit, CORS, redirects | Next/BFF | No es negocio |
| Feature flags | Según dónde se evalúen | Si altera reglas → Nest |

## Pregunta única

> **¿Si esto se pierde o se falsifica, cambia la verdad del juego o la relación con el jugador?**
> Sí → Nest. No, solo dice *quién es* o *cómo se ve* → Next.

## Signaling, chat y tiempo real

**Signaling no es carga pesada** — es el alivio, no el cuello de botella. Lo pesado varía según el tipo:

| Caso | Carga real | Dueño | Dónde escalar |
|---|---|---|---|
| **Signaling WebRTC 1:1** | Muy baja: JSON chico solo al conectar/reconectar; luego el audio/video va P2P | Nest | Gateway WS liviano |
| **Chat texto 1:1** | Baja: mensajes cortos, persistencia + auth | Nest (WS + Postgres) | Redis pub/sub para fan-out |
| **Chat grupal (texto)** | Media: fan-out a N miembros, presencia, moderación | Nest | Redis adapter + rooms |
| **Videollamada grupal** | **Alta**: mesh no aguanta >3-4 → hace falta **SFU** (LiveKit/mediasoup) | Servicio aparte | SFU dedicado (ancho de banda) |
| **WebSockets de juego** | Alta frecuencia, baja latencia, estado por sala | Nest, **proceso aparte** | Sticky sessions + Redis, escalado propio |

**Por qué separar:**
- **Signaling/chat** = baja frecuencia, tolera algo de latencia, se beneficia de rooms + Redis pub/sub.
- **Juego** = alta frecuencia, latencia crítica, muchas salas efímeras; si comparte proceso con el chat, un pico de juego tumba el chat (y viceversa). Mismo Nest, **deploy/gateway separado**.
- **Video grupal** = ni Nest ni Postgres; es un SFU dedicado. El signaling solo coordina.

**Qué queda en Nest (autoridad):** auth de conexión (sesión → `sub`), permisos por room, persistencia de mensajes, moderación, presencia. **El navegador solo habla WebSocket/SFU; nunca ve credenciales de BD.**

**Arquitectura mínima recomendada:**
```
Next (BFF/auth) ──► Nest HTTP (REST negocio)
                     ├─ WS gateway chat/signaling  (proceso A)
                     ├─ WS gateway juego           (proceso B)
                     └─ Redis (pub/sub, presence, rooms)
SFU (LiveKit) solo si hay video grupal
Neon = cero participación
```

Regla: **si es efímero y de baja latencia → gateway WS separado; si es verdad → Postgres; si es video grupal → SFU.** Todo fuera de Neon.

**Estado del signaling 1:1 (resuelto):** `call`, `answerCall`, `webrtcSignal` y presencia viven en el gateway WS de Nest (`backend/src/chat/chat.gateway.ts`). El navegador obtiene un JWT efímero `{ sub }` del BFF (`GET /api/chat/token`, exige sesión NextAuth) y lo envía en el handshake; Nest verifica el JWT y resuelve usuario/rol por `authSub` (rechaza sin token o si el sub no está vinculado). Los eventos solo se enrutan entre los participantes autenticados de la llamada. Se eliminó `frontend/server/server.mts`.

## Fronteras rotas conocidas (pendientes)

- **`GET /auth/profile` demo (`zooup`)**: muta el rol a `zoo` y no se usa desde el frontend. → Eliminar.
- **CRUD `/users` sin autenticación**: sin uso desde el frontend. → Proteger o eliminar.

## Regla invitado vs autenticado en el frontend

Aplica a juegos (P10) y cualquier feature lúdica:

| Capacidad | Invitado | Autenticado |
|---|---|---|
| Catálogo | Público con caché (`GET /v1/games`) | Público con caché |
| Partida | Ejecución en navegador con semilla y puntaje **efímeros** (memoria/`sessionStorage`) | Ejecución en navegador; resultado válido = respuesta de Nest |
| Scoring | Presentacional, **no autoritativo**; el cliente no define reglas duplicadas | Nest recalcula; prevalece el score del servidor |
| Persistencia | **Ninguna**: sin escrituras ni historial | Solo vía BFF `/api/nestjs/*` con sesión NextAuth |
| Claim al registrarse | No aplica | `POST /v1/games/sessions/claim` con `Idempotency-Key` generada en cliente, una sola vez, reintento idempotente |

- El invitado no envía datos personales ni crea historial; recargar pierde el estado.
- El catálogo público no debe depender de una sesión: hoy `/api/nestjs/*` exige sesión, así que P10 deberá exponer una lectura pública (ruta server-side con caché o proxy público de solo lectura).
- Reglas puras de scoring y contratos deben venir de `packages/domain` y `packages/contracts` compartidos; hasta que existan, el frontend no debe reimplementar scoring autoritativo (ver bloqueo en `TODO/P0-frontera-contratos.md` T2.1/T2.2).

## Errores del cliente BFF y backend caído

- `src/lib/api-client.ts` aplica timeout con `AbortController` (15 s por defecto), normaliza errores en `ApiError` (`status`, `data`, `retryAfterSeconds`) y distingue timeout (`408`), red caída (`0`) y errores HTTP del BFF (`401`, `403`, `429`, `500`, `502`, `504`).
- El proxy corta contra Nest a los 10 s (`504 Backend timeout`) y traduce red caída a `502 Backend unavailable`; no reenvía cookies.
- Los consumidores muestran el error en línea sin romper la app; el chat tiene error boundary aislado.
- El invitado (juego en navegador) no depende del BFF, por lo que sigue operativo con backend caído; los flujos persistidos muestran error claro y conservan el estado local para reintentar.

## Prohibido (reglas permanentes)

- **Next escribiendo datos de negocio en Drizzle/Neon** (`src/db/index.ts`): solo identidad.
- **Nest guardando/validando contraseñas o dependiendo del esquema de auth de Next/Neon**: prohibido (resuelto: credencial 100% en Next/Neon).
- **Cliente mandando puntaje/historial y Nest confiando en él**: prohibido; Nest recalcula.
