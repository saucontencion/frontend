# Auth — tareas pendientes

Contexto: login con Google crea usuario en Nest con `password: null` (solo Google).
El formulario de credenciales valida contra bcrypt en Nest, por lo que esas cuentas no pueden entrar con contraseña.

## 1. Definir / restablecer contraseña para usuarios de Google
- [x] Frontend: formulario en `/dashboard` + `POST /api/set-password` (verifica sesión y rol real en Nest vía `/auth/role`).
- [x] Backend Nest: endpoint protegido `POST /auth/set-password` implementado en `backend/src/auth` (hashea con bcrypt y actualiza solo `password` del usuario autenticado).
- [ ] O alternativo: flujo de restablecimiento por email (Resend ya configurado) que genere link con token de un solo uso.
- [ ] Verificar que luego del set-password el login por credenciales completa sesión en Neon (crea/encuentra fila por email).

## 2. Verificación de email antes de auto-vincular Google
- [ ] Implementar envío y verificación de email en `/register` (Resend).
- [x] Desactivar temporalmente `allowDangerousEmailAccountLinking` en `src/auth.ts` (mitiga el pre-register hijack).
- [ ] Marcar `emailVerified` en Neon (`user`) al verificar.
- [ ] Reactivar `allowDangerousEmailAccountLinking: true` en Google solo cuando la verificación de email esté implementada.
- [ ] Riesgo actual mitigado: sin verificación no se auto-vincula Google con cuentas existentes; no reactivar el flag antes de verificar correo.
