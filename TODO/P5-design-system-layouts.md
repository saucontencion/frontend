# Prompt 5 — Frontend: Design system, componentes base y layouts

**Dueño:** frontend
**Depende de:** Prompt 1
**Referencias:** `../../inspiracion del proyecto/florece-app/05-frontend.md`, `19-manual-de-marca-y-voz.md`
**Objetivo:** tokens de marca, componentes UI accesibles y layouts público/app/B2B.
**Cierre:** build/lint verdes; revisión manual de tokens/componentes/accesibilidad; páginas base navegables.

## Etapa E1 — Design tokens

- [x] T1.1 Configurar paleta Tailwind: Verde profundo `#2F6B57`, Terracota `#C97B5A`, Marfil `#FAF8F4`, Carbón `#1F2421` y escalas semánticas.
  - Verificación: revisión de config con los hex correctos; `npm run build` exit 0.
  - Nota: `tailwind.config.ts` define `brand` (#2F6B57), `terracota` (#C97B5A), `marfil` (#FAF8F4), `carbon` (#1F2421) y escalas `success`/`warning`/`danger`/`info`. Build verde.
- [x] T1.2 Configurar tipografía Serif para titulares y Sans para cuerpo; variables CSS globales.
  - Verificación: `globals.css`/`layout.tsx` aplican fuentes; página demo las muestra.
  - Nota: `--font-serif` (Lora) y `--font-sans` (Inter) en `globals.css` y `layout.tsx` (next/font con `display: swap`); `/tailwind-check` muestra titulares serif y cuerpo sans.

## Etapa E2 — Componentes UI base

- [x] T2.1 Implementar `Button`, `Card`, `Badge` con variantes y estados accesibles.
  - Verificación: revisión manual de `role`, `aria-*` y foco visible; `npm run build` verde.
  - Nota: `src/components/ui/{Button,Card,Badge}.tsx`; variantes, disabled/loading con `aria-busy`/`aria-disabled`, foco visible con ring y contraste AA documentado en `docs/ACCESIBILIDAD-P5.md`.
- [x] T2.2 Implementar `Progress` presentacional (barra de avance, valor 0-100, `role="progressbar"`, label).
  - Verificación: `Progress value={50}` expone `aria-valuenow=50` (revisión manual); no contiene lógica de rachas/backend.
  - Nota: `src/components/ui/Progress.tsx`; clampa 0–100, expone `aria-valuenow/min/max`, `aria-valuetext` y `aria-label`; verificado en HTML de `/tailwind-check`.
- [x] T2.3 Implementar `Dialog`, `Header` y `BottomNav` (móvil).
  - Verificación: revisión manual de apertura/cierre de Dialog y navegación activa.
  - Nota: Dialog con Escape, focus trap, retorno de foco y `aria-modal`; Header/BottomNav con `aria-current="page"`. Demo en `/tailwind-check`.

## Etapa E3 — Layouts

- [x] T3.1 Layout público (landing, login, auth) con header/footer.
  - Verificación: rutas públicas renderizan y enlazan a login/registro.
  - Nota: grupo `src/app/(publico)` con `Header`/`Footer`; `/`, `/login`, `/register`, `/verify-email` responden 200 y enlazan a login/registro.
- [x] T3.2 Layout app B2C con BottomNav móvil y sidebar desktop.
  - Verificación: revisión manual de layout responsivo/navegación; rutas protegidas redirigen sin sesión.
  - Nota: grupo `src/app/(app)` con `SideNav` (md+) y `BottomNav` (móvil). `/dashboard`, `/chat` y `/perfil-privado` siguen redirigiendo a `/login` sin sesión (verificado con `next start`).
- [x] T3.3 Layout panel profesional/B2B.
  - Verificación: ruta de panel compila con su navegación.
  - Nota: grupo `src/app/(profesional)` con `SideNav` + nav móvil y `/profesional` compila y responde 200.

## Etapa E4 — Accesibilidad y cierre

- [x] T4.1 Revisar WCAG 2.2 AA: contraste, foco visible, labels, navegación por teclado.
  - Verificación: revisión manual de contraste de botones/tokens y con teclado.
  - Nota: revisión documentada en `docs/ACCESIBILIDAD-P5.md` (ratios de contraste, foco visible, `aria-current`, labels asociados en formularios, reduced motion, área táctil).
- [x] T4.2 Gate: `npm run lint` y `npm run build` verdes.
  - Verificación: `npm run lint` sin warnings/errores y `npm run build` exit 0 con env dummy documentado.
