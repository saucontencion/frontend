# Prompt 7 — Frontend: Hoy, biblioteca y ejecución

**Dueño:** frontend
**Depende de:** Prompt 5 (UI), Prompt 6 (perfil/evaluación), **Prompt 4.5 backend cerrado** (check-ins, diario, progreso)
**Referencias:** `../../inspiracion del proyecto/florece-app/05-frontend.md`, `08-contenido-y-gobernanza-clinica.md`
**Objetivo:** experiencia diaria: vista Hoy, biblioteca filtrable y ejecución de ejercicios con reflexión.
**Cierre:** endpoints reales de Prompt 4.5 consumidos; tests de cada pantalla; build/lint verdes.

## Etapa E1 — Vista Hoy (`/app`)

- [ ] T1.1 Tarjeta de práctica recomendada del día (ejercicio + fortaleza + nivel).
  - Verificación: test con datos de API/recomendación mock; enlace a `/ejercicios/[slug]`.
- [ ] T1.2 Widget de check-in rápido (ánimo, energía, estrés 1-5) conectado a `POST /v1/checkins` y `GET /v1/checkins/today`.
  - Verificación: test de envío, estado completado y error de red; reenvío actualiza el check-in del día.
- [ ] T1.3 Tarjeta de racha y resumen semanal conectada a `GET /v1/progress/summary`.
  - Verificación: test con racha/valores de API; no se calculan rachas en cliente.

## Etapa E2 — Biblioteca (`/ejercicios`)

- [ ] T2.1 Listado con filtros por fortaleza, duración y estado.
  - Verificación: tests de filtros combinados y estado vacío.
- [ ] T2.2 Buscador por texto libre (debounce o submit) alineado a query params de `GET /v1/exercises`.
  - Verificación: test de búsqueda y limpieza de filtros.

## Etapa E3 — Detalle y ejecución

- [ ] T3.1 `/ejercicios/[slug]`: ficha con objetivos, pasos, duración, advertencias y CTA ejecutar.
  - Verificación: test con ficha mock; 404 si slug no existe.
- [ ] T3.2 `/ejercicios/[slug]/ejecutar`: guía paso a paso con temporizador y progreso visual (`Progress`).
  - Verificación: test de avance de pasos y temporizador (fake timers).
- [ ] T3.3 Reflexión final + calificación de utilidad 1-5; enviar `POST /v1/exercise-logs` y, si hay texto, `POST /v1/journal`.
  - Verificación: test de envío completo, validación de rango y éxito; texto no se guarda en localStorage sin necesidad.

## Etapa E4 — Cierre

- [ ] T4.1 Estados de carga/error/vacío consistentes y accesibles en las tres pantallas.
  - Verificación: tests de estados y revisión con teclado.
- [ ] T4.2 Gate: `npm test`, `npm run lint`, `npm run build` verdes.
