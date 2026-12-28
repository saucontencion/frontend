# Auth — tareas pendientes

Contexto: login con Google crea usuario en Nest con `password: null` (solo Google).
El formulario de credenciales valida contra bcrypt en Nest, por lo que esas cuentas no pueden entrar con contraseña.

## 1. Definir / restablecer contraseña para usuarios de Google
- [x] Frontend: formulario en `/dashboard` + `POST /api/set-password` (verifica sesión y rol real en Nest vía `/auth/role`).
- [x] Backend Nest: endpoint protegido `POST /auth/set-password` implementado en `backend/src/auth` (hashea con bcrypt y actualiza solo `password` del usuario autenticado).
- [ ] O alternativo: flujo de restablecimiento por email (Resend ya configurado) que genere link con token de un solo uso.
- [ ] Verificar que luego del set-password el login por credenciales completa sesión en Neon (crea/encuentra fila por email).

## 2. Pendiente externo (Blocker producción)
- [ ] Verificar dominio en Resend (DNS SPF/DKIM) y configurar `EMAIL_FROM` en producción.
  Hasta tener dominio, en local `onboarding@resend.dev` solo entrega al correo dueño de la cuenta Resend.
