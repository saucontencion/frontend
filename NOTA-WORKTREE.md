# Worktree: simple-peer

Rama: `fix/simple-peer-types`
Directorio: `/home/enoc/Documentos/frontend-simple-peer`

## Contexto

Trabajo aparte para arreglar los errores de tipos de `simple-peer` sin tocar `master` ni el trabajo de auth.

Errores actuales (`npx tsc --noEmit`):

1. `src/componets/simple-peer/listOnlineUsers.tsx:15` — `Parameter 'u' implicitly has an 'any' type` (porque `onlineUsers` viene como `any` desde el contexto).
2. `src/componets/simple-peer/listOnlineUsers.tsx:31` — `Parameter 'onlineUser' implicitly has an 'any' type` (mismo motivo en el `.map`).
3. `src/context/socketPeer.tsx:3` — `Could not find a declaration file for module 'simple-peer'` (el paquete no trae tipos y no está instalado `@types/simple-peer`).

## Plan de arreglo

- Instalar `@types/simple-peer` como dev dependency (`npm i -D @types/simple-peer`) o crear `src/types/simple-peer.d.ts` con `declare module "simple-peer";` si no se quiere depender de red.
- Exportar en `src/context/socketPeer.tsx` el tipo `OnlineUser = { socketId: string; name?: string }` y tipar `onlineUsers` como `OnlineUser[] | null`.
- En `src/componets/simple-peer/listOnlineUsers.tsx`, tipar `u`/`onlineUser` con `OnlineUser` (o tipar el contexto).
- Verificar con `npx tsc --noEmit` que queden 0 errores.

## Notas de uso

- `node_modules` y `.next` no se comparten con el repo principal; ya se ejecutó `npm install` en este worktree.
- `.env.local` se copió desde `/home/enoc/Documentos/frontend/.env.local` (no está versionado).
- No correr dos `next dev` en el mismo puerto; si se necesita el principal a la vez: `npm run dev -- -p 3001`.
- Al terminar: `git worktree remove ../frontend-simple-peer` (y borrar la rama `fix/simple-peer-types` si ya se fusionó).
