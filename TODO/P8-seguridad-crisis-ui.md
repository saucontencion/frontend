# Prompt 8 — Frontend: Seguridad, crisis y disclaimers (UI)

**Dueño:** frontend
**Depende de:** Prompt 5 (UI), Prompt 7 (diario/reflexión), Prompt 8 API (endpoint de crisis)
**Referencias:** `../../inspiracion del proyecto/florece-app/21-referencia-dsm-5-y-limites-clinicos.md`, `08-contenido-y-gobernanza-clinica.md` sección 5
**Objetivo:** acceso rápido a recursos de crisis, selección por país, sugerencia ante lenguaje de riesgo y disclaimers visibles.
**Cierre:** `/crisis` accesible en ≤2 clics; modal y detector revisados manualmente; build/lint verdes.

## Etapa E1 — Recursos de crisis

- [ ] T1.1 Crear `<CrisisResourcesModal />` y ruta `/crisis`; acceso desde header/nav y en ≤2 clics desde cualquier pantalla de la app.
  - Verificación: revisión manual de apertura desde navegación y de ruta directa.
- [ ] T1.2 Selector de país conectado a `GET /v1/crisis-resources?country=...`; mostrar teléfono/URL del país y fallback.
  - Verificación: revisión manual para MX/ES/CO y país sin datos.

## Etapa E2 — Detector de riesgo y disclaimers

- [ ] T2.1 Detector client-side de palabras clave de alto riesgo en diario/reflexión que sugiera suavemente el botón de ayuda sin bloquear al usuario.
  - Verificación: revisión manual con frases de riesgo y frases normales; nunca deshabilita el envío.
- [ ] T2.2 Mostrar disclaimers obligatorios en evaluación, resultado, Hoy y crisis (desde API/constante versionada).
  - Verificación: revisión manual de presencia de disclaimer no diagnóstico/no médico en cada pantalla clave.
- [ ] T2.3 Asegurar que la UI no muestra terminología DSM-5 ni diagnósticos clínicos.
  - Verificación: revisión de textos de componentes clave sin términos prohibidos.
- [ ] T2.4 Gate: `npm run lint` y `npm run build` verdes.
