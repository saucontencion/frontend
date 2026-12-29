# Seguridad interna BFF → Nest: JWT asimétrico Ed25519

Solución final para autenticar llamadas internas del frontend/BFF hacia endpoints privados de Nest (`POST /auth/sync`). Reemplaza el secreto compartido `x-internal-secret` / `INTERNAL_SYNC_SECRET`.

## Diseño

- **Algoritmo:** `EdDSA` (Ed25519).
- **Emisor:** frontend/BFF (`frontend/src/app/lib/internal-jwt.ts`). Firma con clave privada PKCS8 DER en base64.
- **Verificador:** backend (`backend/src/auth/guard/internal/internal.guard.ts`). Verifica con clave pública SPKI DER en base64, seleccionada por `kid`.
- **Vida útil:** 30 segundos (`exp = iat + 30`). Tolerancia de reloj: 5 segundos. El guard rechaza tokens con TTL mayor a 60 segundos.
- **Claims:** `iss: "bff"`, `aud: "internal-api"`, `sub: "bff"`, `scope: "auth:sync"`, `iat`, `exp`.
- **Header JWT:** `alg: "EdDSA"`, `typ: "JWT"`, `kid: "k1"`.
- **Transporte:** `Authorization: Bearer <jwt>` (reemplaza `x-internal-secret`).
- **Scope por endpoint:** `@InternalScope("auth:sync")` en `POST /auth/sync` (`backend/src/auth/decorators/internal-scope.decorator.ts`). El guard lee el scope requerido vía `Reflector`.
- **Validaciones del guard:**
  - Token con exactamente 3 partes base64url.
  - `alg` restringido a `EdDSA` (rechaza `none`, `HS256`, etc.).
  - `kid` presente y existente en `INTERNAL_JWT_PUBLIC_KEYS`.
  - Firma verificada con `crypto.verify` y la pública SPKI del `kid`.
  - `iss`, `aud`, `sub` y `scope` exactos.
  - `iat`/`exp` numéricos y finitos; `iat` no futuro (tolerancia 5s), `exp` no vencido (tolerancia 5s), `exp > iat`, TTL máximo 60s.
  - Sin claves configuradas o JSON inválido → rechaza (fail closed).

## Variables de entorno

Backend (`backend/.env`):

```env
INTERNAL_JWT_PUBLIC_KEYS='{"k1":"<SPKI_DER_BASE64>"}'
```

Frontend (`frontend/.env.local`):

```env
INTERNAL_JWT_KID="k1"
INTERNAL_JWT_PRIVATE_KEY="<PKCS8_DER_BASE64>"
```

- La privada solo vive en el frontend; el backend solo tiene públicas.
- Se eliminó `INTERNAL_SYNC_SECRET` de ambos lados.
- Ambas variables son de servidor: nunca usar prefijo `NEXT_PUBLIC_`.

## Generar claves

```bash
openssl genpkey -algorithm ed25519 -out /tmp/opencode/internal.key
PRIV=$(openssl pkey -in /tmp/opencode/internal.key -outform DER | base64 -w0)
PUB=$(openssl pkey -in /tmp/opencode/internal.key -pubout -outform DER | base64 -w0)
rm /tmp/opencode/internal.key

# Backend
echo "INTERNAL_JWT_PUBLIC_KEYS='{\"k1\":\"$PUB\"}'"

# Frontend
echo "INTERNAL_JWT_KID=\"k1\""
echo "INTERNAL_JWT_PRIVATE_KEY=\"$PRIV\""
```

## Rotación sin downtime

1. Generar par nuevo (`k2`) y agregar su pública al JSON de `INTERNAL_JWT_PUBLIC_KEYS` en backend, conservando `k1`.
2. Desplegar/reiniciar backend (ahora acepta ambos `kid`).
3. Cambiar en frontend `INTERNAL_JWT_KID="k2"` e `INTERNAL_JWT_PRIVATE_KEY` por la nueva privada.
4. Desplegar/reiniciar frontend.
5. Quitar `k1` de `INTERNAL_JWT_PUBLIC_KEYS` en backend y redesplegar.

## Archivos

Backend:

- `src/auth/guard/internal/internal.guard.ts`
- `src/auth/guard/internal/internal.guard.spec.ts` (nuevo)
- `src/auth/decorators/internal-scope.decorator.ts` (nuevo)
- `src/auth/auth.controller.ts`
- `.env`, `.env.example`

Frontend:

- `src/app/lib/internal-jwt.ts` (nuevo)
- `src/auth.ts`
- `src/app/api/register/route.ts`
- `.env.local`, `.env.example`

Documentación relacionada: `docs/BASES-DE-DATOS.md`, `README.md`; en frontend `docs/frontera.md`, `docs/BASES-DE-DATOS.md`.

## Verificación

```bash
# Backend: tests del guard (firma, expiración, claims, alg/kid inválidos, sin claves)
cd /home/enoc/Documentos/backend && npx jest src/auth/guard/internal/internal.guard.spec.ts --runInBand

# Tipado
cd /home/enoc/Documentos/backend && npx tsc --noEmit -p tsconfig.json
cd /home/enoc/Documentos/frontend && npx tsc --noEmit

# Sin referencias al secreto viejo
grep -R "INTERNAL_SYNC_SECRET\|x-internal-secret" backend/src frontend/src backend/.env* frontend/.env* || true
```

## Pendientes / trabajo futuro

- Validación de variables de entorno al arranque del backend (hoy el guard falla cerrado si faltan claves).
- Tests automatizados del firmante en frontend (el frontend aún no tiene runner de tests configurado).
- **mTLS** entre servicios no se implementó en esta iteración; queda como capa opcional (ambos corren en la misma VPS/servidor, por lo que es viable agregarlo con certificados cliente/servidor).
- El JWT de usuario del BFF (`JWT_SECRET_nest`, HS256) sigue usando secreto simétrico compartido; es un canal distinto al interno y puede migrarse a asimétrico en P12.
