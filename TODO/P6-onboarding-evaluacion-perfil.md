# Prompt 6 — Frontend: Onboarding, evaluación y perfil

**Dueño:** frontend
**Depende de:** Prompt 5 (UI/layouts) y Prompt 4 (API de evaluaciones)
**Referencias:** `../../inspiracion del proyecto/florece-app/03-usuarios-y-requisitos.md` (4.1), `05-frontend.md`
**Objetivo:** flujo inicial B2C: onboarding, evaluación por bloques y resultado del perfil de fortalezas.
**Cierre:** flujo completo contra la API verificado manualmente; sin lógica de scoring en el frontend.

## Etapa E1 — Onboarding

- [ ] T1.1 Crear `/onboarding` como wizard de 4 pasos (objetivo, tiempo disponible, horario/recordatorio, consentimiento granular) con React Hook Form + Zod.
  - Verificación: revisión manual de avance/validación por paso; envío persiste consentimiento vía API.
- [ ] T1.2 Mostrar barra de avance del onboarding usando `Progress`.
  - Verificación: revisión manual de `role="progressbar"` con paso actual.

## Etapa E2 — Evaluación

- [ ] T2.1 Crear `/evaluacion` con bloques de preguntas, escala Likert accesible y navegación entre bloques.
  - Verificación: revisión manual de render de bloque, selección de respuesta y envío.
- [ ] T2.2 Integrar `POST /v1/assessments/start`, `answers` y `complete` con autoguardado y pausar/retomar.
  - Verificación: prueba manual contra la API: reanuda sesión abierta, guarda parcial, completa y redirige.
- [ ] T2.3 Mostrar barra "12 de 48" con `Progress` y texto accesible del conteo.
  - Verificación: revisión manual del label y `aria-valuenow` actualizado al responder.

## Etapa E3 — Resultado del perfil

- [ ] T3.1 Crear `/evaluacion/resultado` con mapa visual de 26 fortalezas clasificadas en Infrauso/Equilibrio/Suprauso.
  - Verificación: revisión con datos de muestra muestra 26 tarjetas y niveles correctos.
- [ ] T3.2 Card de recomendaciones + CTA para crear "Plan de 4 semanas"; disclaimer visible no médico/no diagnóstico.
  - Verificación: revisión manual de CTA y de texto de disclaimer desde API o constante versionada.
- [ ] T3.3 Gate: `npm run lint` y `npm run build` verdes.
