# Frontend (Next.js + Auth.js)

Frontend Next.js con autenticación (credenciales, Google y Resend/magic link) contra un backend NestJS.

## Stack

- **Next.js 15.2.8** + React 19 + TypeScript.
- **Auth.js/NextAuth v5** + Drizzle ORM + Neon (solo identidad, servidor).
- **Tailwind CSS 3.4** (PostCSS + Autoprefixer) para utilidades nuevas; `preflight` desactivado para convivir con Bootstrap 5 y los estilos/tokens de `src/app/globals.css`.
- **Lucide React** para íconos.
- **React Hook Form** + **Zod** para formularios y validación.
- **Bootstrap 5** y CSS global existente como base visual heredada.

## Estructura

- `src/app/`: páginas y route handlers; BFF en `src/app/api/nestjs/[...slugArr]/route.ts`.
- `src/components/` y `src/features/`: UI y funcionalidades (chat, contactos, etc.).
- `src/lib/`: utilidades de servidor/cliente; cliente fetch central en `src/lib/api-client.ts`.
- `src/db/`: esquema Drizzle y conexión Neon (solo servidor).
- `src/providers/`, `src/context/`: providers de sesión, tema y sockets.
- `tailwind.config.ts` y `postcss.config.js`: configuración de Tailwind.
- `docs/` y `TODO/`: contratos, frontera y tareas.

## Comandos

```bash
cp .env.example .env.local
npm install
npm run dev      # desarrollo en http://localhost:3000
npm run lint     # ESLint / next lint
npm run build    # build de producción (gate de cierre)
npm run start    # servir build de producción
```

## Bases de datos (regla obligatoria)

Este repo usa **Neon/PostgreSQL solo para NextAuth/Auth.js** (`user`, `account`, `session`, `verificationToken`).
La base de negocio del backend (NestJS) vive en su **PostgreSQL propio con Prisma** (`user` con password/rol heredado, `cat`, `zookeeper`); es otra base con otro `DATABASE_URL`.

No mezclar tablas ni apuntar un ORM a la base equivocada. Ver [`docs/BASES-DE-DATOS.md`](docs/BASES-DE-DATOS.md).

## Inicio rápido

```bash
cp .env.example .env.local
npm install
npm run dev
```

El backend NestJS debe estar corriendo y compartir la clave pública Ed25519 (`INTERNAL_JWT_PUBLIC_KEYS`) y `JWT_SECRET`.
El frontend firma el JWT interno con `INTERNAL_JWT_PRIVATE_KEY` + `INTERNAL_JWT_KID`. Detalle (claims, variables, rotación y verificación): [`docs/JWT-INTERNO-BFF.md`](docs/JWT-INTERNO-BFF.md).

## Proxy BFF y JWT de usuario hacia Nest

Las llamadas del navegador al backend pasan por `/api/nestjs/[...slugArr]` y el handshake WebSocket de chat obtiene su token en `/api/chat/token`. El cliente central `src/lib/api-client.ts` (`apiFetch`/`nestApi`) envía `credentials: "include"` para que viaje la cookie de sesión httpOnly de NextAuth (nunca se lee ni se guarda en JavaScript), aplica timeout y normaliza errores con `ApiError`; lo usan `ContactsManager` y `dashboard`. Ambos usan el helper `src/lib/user-jwt.ts`:

- **Algoritmo:** HS256 con `JWT_SECRET_nest` (debe ser igual a `JWT_SECRET` del backend; variable solo de servidor).
- **Claims:** `sub` (id opaco de NextAuth/Neon), `iss: "frontend-bff"`, `aud: "nestjs-api"`, `iat`, `exp` a 300 s. Sin `email` ni `role`.
- **Base URL:** `BACKEND_URL` ya incluye `/api/v1`; los slugs de la allowlist son relativos a esa base (ej. `chat/contacts`). El cliente (Socket.IO) la recibe como `NEXT_PUBLIC_BACKEND_URL` vía `next.config.js`.
- **Allowlist actual:** `GET cats`; `chat/directory` GET; `chat/contacts` GET/POST; `chat/contacts/:id/(block|unblock)` PATCH; `chat/consents` GET/POST. `me` DELETE y `me/export` GET **no** están en el proxy público: solo se llaman server-side desde `/api/account/*` mediante `callNestAsUser` (slug tipado). Juegos se agregarán cuando existan en Nest.
- **Protecciones:** sin sesión 401; usuario borrado en Neon 401 (se revalida `userExists` en `/api/nestjs/*` y `/api/chat/token`); ruta/método no permitido 403; rate limit 60 req/min por `sub` + IP (429 con `Retry-After`); timeout 10 s (504), red caída 502, configuración ausente 500, `429` de Nest propagado con `Retry-After` en `/api/account/*`; sin reenvío de cookies.
- **Validación backend:** Nest exige firma HS256, `sub`, `iss: "frontend-bff"` y `aud: "nestjs-api"` en `AuthGuard` y `ChatGateway` (`src/auth/user-token.constants.ts`).
- **Prueba cruzada:** checklist y resultados en [`docs/PRUEBA-CRUZADA-BFF-NEST.md`](docs/PRUEBA-CRUZADA-BFF-NEST.md).

Detalle del token interno BFF → Nest: [`docs/JWT-INTERNO-BFF.md`](docs/JWT-INTERNO-BFF.md).

## Cuenta: exportación y borrado

Desde `/perfil-privado` el usuario exporta sus datos (`GET /api/account/export`) o borra su cuenta
(`POST /api/account/delete` con confirmación por email). El borrado coordina ambas bases:
primero Nest (`DELETE /me`, idempotente por `sub`) y después Neon (identidad/credenciales),
con auditoría sin PII; al completar expira las cookies de sesión NextAuth y el BFF rechaza sesiones
cuyo usuario ya no exista en Neon. Contrato y flujo: [`docs/BORRADO-EXPORTACION-CUENTA.md`](docs/BORRADO-EXPORTACION-CUENTA.md).

## Chat y realtime (P11)

En `/chat` la sección de contactos usa el proxy BFF `/api/nestjs/chat/*` para listar usuarios, agregar contactos y gestionar consentimientos; la presencia y la señalización solo se habilitan entre pares con consentimiento mutuo y sin bloqueo.

- **Carga perezosa:** la UI de chat y `simple-peer`/`RTCPeerConnection` se cargan de forma perezosa (`dynamic` con `ssr: false`) solo al entrar a `/chat`, en un chunk separado del bundle global (`src/features/chat/ChatFeature.tsx`); `simple-peer` se importa dinámicamente dentro de `src/context/socketPeer.tsx`.
- **Sin historial en el MVP:** los mensajes viajan solo por el DataChannel P2P entre los dos participantes; no se graban, no se almacenan en el servidor ni en logs y se pierden al finalizar la llamada. El chat muestra un aviso visible de privacidad (`role="note"`).
- **Señalización autenticada:** el handshake WebSocket usa un token corto obtenido de `/api/chat/token` (JWT firmado por el BFF a partir de la sesión NextAuth); el cliente lo renueva antes de expirar y ante errores de conexión, y si no hay sesión (401/403) no se conecta ni reintenta. Sin `server/server.mts` propio.
- **Revisión P0 contra `TODO/P11-realtime-chat-ui.md`:** coincide con P11 T1.1, T1.2, T1.3, T2.3 y T3.2; quedan abiertos en P11 la prueba manual en dos navegadores con TURN (T2.1, T2.2, T3.1).

## Juegos: invitado vs autenticado (P0 T1.2 / P10)

Contrato de frontera que debe cumplir la feature de juegos (`TODO/P10-juegos-frontend.md`); la feature todavía no está implementada en `src/features/games`.

| Aspecto | Invitado (sin sesión) | Autenticado |
|---|---|---|
| Catálogo | Público (`GET /v1/games`) con caché; la ruta debe funcionar sin sesión | Mismo catálogo |
| Ejecución | En el navegador: semilla y estado/puntaje efímeros en memoria/`sessionStorage` | Igual, pero el resultado válido es el que devuelve Nest |
| Scoring | Puntaje solo presentacional; el cliente nunca es autoridad | Nest recalcula al persistir; prevalece el score del servidor |
| Persistencia | Ninguna: sin escrituras al servidor ni historial | Solo vía BFF autenticado (`/api/nestjs/*`) con sesión NextAuth |
| Claim | No aplica | Tras registro/login, `POST /v1/games/sessions/claim` con `Idempotency-Key` estable y reintento idempotente |

- **Regla:** si se pierde o falsifica y cambia la verdad del juego, es de Nest/Postgres; el navegador solo ejecuta estado efímero. Ver [`docs/frontera.md`](docs/frontera.md).
- **Pendiente P10:** el catálogo público requerirá una vía de lectura pública (hoy el proxy `/api/nestjs/*` y el middleware exigen sesión) y las reglas puras compartidas llegarán vía `packages/domain` (bloqueado, ver P0 T2.1/T2.2).

## Errores del cliente BFF y backend caído (P0 T2.3)

`src/lib/api-client.ts` centraliza el acceso del navegador al BFF:

- **Timeout:** `apiFetch` usa `AbortController` con 15 s por defecto (`timeoutMs` configurable); al vencer lanza `ApiError` con `status: 408` y mensaje `La solicitud tardó demasiado. Intenta de nuevo.` El proxy servidor corta a los 10 s y responde `504 Backend timeout`, por lo que el 504 llega antes que el timeout del cliente.
- **Red caída / `fetch` rechazado:** `ApiError` con `status: 0` y mensaje `No se pudo conectar con el servidor. Revisa tu conexión.`
- **Errores HTTP:** `ApiError` conserva `status`, `data`, `retryAfterSeconds` y extrae `message`/`error` del JSON del BFF (`401 Unauthorized`, `403 Route not allowed`, `429 Too many requests`, `500 Backend/Auth not configured`, `502 Backend unavailable`, `504 Backend timeout`).
- **Fallback en UI:** los consumidores actuales (`ContactsManager`, `dashboard`) capturan el error y muestran un aviso en línea sin romper la página; el chat tiene `ChatErrorBoundary` aislado.
- **Parte invitado:** el juego invitado no depende del BFF (estado local en navegador), por lo que un backend caído no lo bloquea. La prueba end-to-end de ese fallback queda pendiente junto con la implementación de P10 (T3.3).
- **Verificación:** `npm run verify:api-client` (timeout, red caída, 504, 429 con `Retry-After`, éxito con `credentials: "include"` y fallback estático de consumidores), más `npm run lint` y `npm run build`.
