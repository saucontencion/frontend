# Prompt 5 — Frontend: Design system, componentes base y layouts

**Dueño:** frontend
**Depende de:** Prompt 1
**Referencias:** `../../inspiracion del proyecto/florece-app/05-frontend.md`, `19-manual-de-marca-y-voz.md`
**Objetivo:** tokens de marca, componentes UI accesibles y layouts público/app/B2B.
**Cierre:** build/lint verdes; revisión manual de tokens/componentes/accesibilidad; páginas base navegables.

## Etapa E1 — Design tokens

- [ ] T1.1 Configurar paleta Tailwind: Verde profundo `#2F6B57`, Terracota `#C97B5A`, Marfil `#FAF8F4`, Carbón `#1F2421` y escalas semánticas.
  - Verificación: revisión de config con los hex correctos; `npm run build` exit 0.
- [ ] T1.2 Configurar tipografía Serif para titulares y Sans para cuerpo; variables CSS globales.
  - Verificación: `globals.css`/`layout.tsx` aplican fuentes; página demo las muestra.

## Etapa E2 — Componentes UI base

- [ ] T2.1 Implementar `Button`, `Card`, `Badge` con variantes y estados accesibles.
  - Verificación: revisión manual de `role`, `aria-*` y foco visible; `npm run build` verde.
- [ ] T2.2 Implementar `Progress` presentacional (barra de avance, valor 0-100, `role="progressbar"`, label).
  - Verificación: `Progress value={50}` expone `aria-valuenow=50` (revisión manual); no contiene lógica de rachas/backend.
- [ ] T2.3 Implementar `Dialog`, `Header` y `BottomNav` (móvil).
  - Verificación: revisión manual de apertura/cierre de Dialog y navegación activa.

## Etapa E3 — Layouts

- [ ] T3.1 Layout público (landing, login, auth) con header/footer.
  - Verificación: rutas públicas renderizan y enlazan a login/registro.
- [ ] T3.2 Layout app B2C con BottomNav móvil y sidebar desktop.
  - Verificación: revisión manual de layout responsivo/navegación; rutas protegidas redirigen sin sesión.
- [ ] T3.3 Layout panel profesional/B2B.
  - Verificación: ruta de panel compila con su navegación.

## Etapa E4 — Accesibilidad y cierre

- [ ] T4.1 Revisar WCAG 2.2 AA: contraste, foco visible, labels, navegación por teclado.
  - Verificación: revisión manual de contraste de botones/tokens y con teclado.
- [ ] T4.2 Gate: `npm run lint` y `npm run build` verdes.
