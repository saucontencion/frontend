# Prueba cruzada BFF (Next) ↔ Nest — P12 T4.1

Fecha: 2026-12-29. Frontend `:3000`, backend `:8001`. Secreto verificado igual en ambos entornos (`JWT_SECRET_nest` = `JWT_SECRET`) sin imprimirlo.

## Cambio de backend validado

- `src/auth/user-token.constants.ts`: `iss: "frontend-bff"`, `aud: "nestjs-api"`, `algorithms: ["HS256"]`.
- `src/auth/guard/auth/auth.guard.ts` y `src/chat/chat.gateway.ts`: `verifyAsync` exige `algorithms`, `issuer` y `audience` además de `sub`.
- Gate backend: `npm run build` OK, `npx jest --runInBand` 4 suites / 20 tests OK.

## Checklist ejecutado

### Token usable y claims

- [x] `/api/chat/token` sin sesión → `401 {"error":"Unauthorized"}`.
- [x] `/api/chat/token` con sesión → `{ token }`; header `{ alg: "HS256", typ: "JWT" }`; payload solo `sub, iat, exp, aud, iss`; `iss=frontend-bff`, `aud=nestjs-api`, TTL `300 s`; sin `email` ni `role`.
- [x] Token emitido por el proxy capturado con backend mock: mismos claims y TTL `300 s`; header `Authorization: Bearer <token>` presente; `Cookie` ausente.

### Nest directo (`GET http://localhost:8001/api/v1/chat/contacts`)

| Caso | Esperado | Resultado |
|---|---|---|
| Token válido del BFF | 200 | 200 |
| `iss` distinto | 401 | 401 |
| `aud` distinto | 401 | 401 |
| sin `iss`/`aud` | 401 | 401 |
| expirado (`exp` pasado) | 401 | 401 |
| sin `sub` | 401 | 401 |
| `sub` inexistente en Nest | 401 | 401 |
| firmado con otro secreto | 401 | 401 |
| sin header `Authorization` | 401 | 401 |

### WebSocket (`socket.io-client` contra `:8001`)

| Caso | Resultado |
|---|---|
| Token válido | conecta y permanece conectado |
| `iss` inválido / `aud` inválido / sin `iss`-`aud` / expirado / otro secreto / `sub` inexistente | `io server disconnect` inmediato |

### BFF a través de sesión real (NextAuth credentials + `curl`)

- [x] Sin sesión: `GET /api/nestjs/cats`, `GET /api/nestjs/chat/contacts` → `401` JSON (middleware/handler).
- [x] Fuera de allowlist con sesión: `GET /api/nestjs/users` → `403`.
- [x] Método no permitido con sesión: `POST /api/nestjs/cats` → `403`; `DELETE /api/nestjs/cats` → `403` (método fuera de la allowlist).
- [x] Rutas válidas con sesión contra Nest real: `GET /api/nestjs/chat/contacts` y `/chat/directory` → `200` (confirma que Nest acepta el token del proxy).
- [x] Respuestas backend (mock): `204` sin cuerpo; `text/plain` reenviado con su `Content-Type`; JSON inválido → `502 {"error":"Invalid backend response"}`; JSON válido → `200`.
- [x] Backend lento (>10 s): `POST /api/nestjs/chat/contacts` → `504 {"error":"Backend timeout"}` (~10 s).
- [x] Backend caído (puerto sin escuchar): `GET /api/nestjs/cats` → `502 {"error":"Backend unavailable"}`.
- [x] Sin `JWT_SECRET_nest`: proxy y `/api/chat/token` → `500 {"error":"Auth not configured"}`.
- [x] Sin `NEXT_PUBLIC_BACKEND_URL`: proxy → `500 {"error":"Backend not configured"}`.
- [x] Rate limit: 60 req/min por `sub`+IP; tras agotar cuota → `429 {"error":"Too many requests"}` con `Retry-After` (p. ej. `45`).
- [x] Cookies: backend mock no recibió `Cookie`; solo `Authorization: Bearer`.
- [x] Logs de las corridas sin tokens ni email de prueba; BFF sin `console.*`.
- [x] `npm run lint` y `npm run build` frontend verdes; `grep -R "INTERNAL_JWT_PRIVATE_KEY\|JWT_SECRET_nest\|DATABASE_URL" .next/static` sin resultados.

## Limpieza

- Usuario temporal de prueba eliminado de Neon (`user`, `verificationToken`) y de Nest (`user` por `authSub`).
- Nota: `me` (`DELETE`) y `me/export` (`GET`) **no** están en la allowlist pública del proxy `/api/nestjs/*`; solo se llaman server-side desde `/api/account/*` con `callNestAsUser`. Juegos se agregan a `ALLOWED_ROUTES` cuando existan en Nest.
