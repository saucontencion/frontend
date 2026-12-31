# Auth — tareas pendientes

Contexto: login con Google crea usuario en Nest con `password: null` (solo Google).
El formulario de credenciales valida contra bcrypt en Nest, por lo que esas cuentas no pueden entrar con contraseña.

## 1. Definir / restablecer contraseña para usuarios de Google
- [x] Frontend: formulario en `/dashboard` + `POST /api/set-password` (verifica sesión y rol real en Nest vía `/auth/role`).
- [x] Backend Nest: endpoint protegido `POST /auth/set-password` implementado en `backend/src/auth` (hashea con bcrypt y actualiza solo `password` del usuario autenticado).
- [ ] O alternativo: flujo de restablecimiento por email (Resend ya configurado) que genere link con token de un solo uso.
- [ ] Verificar que luego del set-password el login por credenciales completa sesión en Neon (crea/encuentra fila por email).

## 2. Seguridad de vinculación y verificación
- [x] `allowDangerousEmailAccountLinking` desactivado en Google.
- [x] Auto-vínculo Google solo para usuarios existentes con `emailVerified` (o reclamación de cuenta no verificada invalidando la contraseña previa en Nest).
- [x] Magic link (Resend) sobre cuenta no verificada invalida la contraseña previa en Nest antes de verificar.
- [x] El enlace de verificación exige la contraseña del registro en `/verify-email/confirm` antes de marcar `emailVerified`.
- [x] Confirmación de verificación con rate limit (10 intentos / 15 min por IP) y mensajes de error de vinculación/reclamación en login.
- [x] Backend Nest: `InternalGuard` protege llamadas internas del BFF con JWT EdDSA (`Authorization: Bearer`, scope `auth:sync`); ver `backend/docs/JWT-INTERNO-BFF.md`. (`POST /auth/clear-password` quedó retirado.)

## 3. Pendiente externo (Blocker producción)
- [x] Verificar dominio en Resend (DNS SPF/DKIM) y configurar `EMAIL_FROM` en producción (`Sauconten Cuentas <cuentas@sauconten.app>`).
  Hasta tener dominio, en local `onboarding@resend.dev` solo entrega al correo dueño de la cuenta Resend.
