# Revisión manual de accesibilidad — P5 (WCAG 2.2 AA)

Fecha: 2027-01-01 · Rama: `feat/p5-design-system`
Alcance: tokens de marca, componentes `Button`, `Card`, `Badge`, `Progress`,
`Dialog`, `Header`, `Footer`, `SideNav`, `BottomNav` y layouts público, app y
profesional.

## 1. Contraste de color (WCAG 1.4.3 AA ≥ 4,5:1 texto normal)

| Combinación | Ratio | Resultado |
|---|---:|---|
| Blanco `#FFFFFF` sobre Verde profundo `#2F6B57` (Button primary) | 6,25:1 | AA |
| Carbón `#1F2421` sobre Marfil `#FAF8F4` (texto base) | 14,86:1 | AAA |
| Carbón `#1F2421` sobre Terracota `#C97B5A` (Button accent) | 4,85:1 | AA |
| Blanco sobre Terracota `#C97B5A` | 3,25:1 | **No usar** para texto normal |
| Blanco sobre Peligro `#B42318` (Button danger) | 6,57:1 | AA |
| Blanco sobre Éxito `#3F8F6B` | 3,92:1 | **No usar**; usar texto oscuro `#141815` (4,57:1) |
| Blanco sobre Alerta `#B7791F` | 3,64:1 | **No usar**; usar texto oscuro `#141815` (4,92:1) |
| Blanco sobre Info `#4A6FA5` | 5,11:1 | AA |
| Badge brand `#1D4438` sobre `#EEF5F2` | 9,80:1 | AAA |
| Badge accent `#653A28` sobre `#FBF1EC` | 8,63:1 | AAA |
| Badge neutral `#2B3530` sobre `#F2F4F3` | 11,49:1 | AAA |
| Badge success `#255943` sobre `#E7F4EE` | 7,17:1 | AAA |
| Badge warning `#7A4E12` sobre `#FBF3E4` | 6,51:1 | AA |
| Badge danger `#8A1B13` sobre `#FBE9E7` | 7,97:1 | AAA |
| Badge info `#31517F` sobre `#EAF0F8` | 7,01:1 | AA |

Decisiones de diseño:
- Terracota se usa como fondo de **acento con texto Carbón**, nunca blanco.
- Éxito y Alerta llevan texto oscuro; sus variantes de badge usan fondos suaves
  con texto oscuro.
- El estado `disabled` queda exento de contraste AA (WCAG 1.4.3), pero se
  refuerza con `disabled`/`aria-disabled` y opacidad.
- Los botones y badges incluyen texto, no dependen solo del color.

## 2. Foco visible y teclado (2.4.7, 2.4.11)

- Regla global `:focus-visible` con contorno verde `#2F6B57` de 2 px y offset.
- `Button` y enlaces de navegación usan `focus-visible:ring-2` con offset;
  nunca se elimina el foco sin reemplazo.
- `Dialog`: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`,
  `aria-describedby` opcional; cierra con `Escape`, atrapa `Tab`/`Shift+Tab`,
  enfoca al abrir y devuelve el foco al elemento disparador al cerrar.
- `Header`, `SideNav` y `BottomNav` marcan la ruta activa con
  `aria-current="page"` además del estilo visual.
- Enlace "Saltar al contenido principal" en `src/app/layout.tsx`; cada layout
  expone `<main id="contenido">`.

## 3. Etiquetas y semántica (1.3.1, 3.3.2, 4.1.2)

- `Progress`: `role="progressbar"`, `aria-valuenow`, `aria-valuemin=0`,
  `aria-valuemax=100`, `aria-valuetext` y `aria-label`; valor acotado 0–100.
  Sin lógica de negocio.
- `Dialog` con título obligatorio asociado por `id` y botón de cierre con
  `aria-label="Cerrar diálogo"`.
- Formularios de `/login`, `/register` y `/verify-email`: `label htmlFor`
  asociado a cada `input id`, `autoComplete` adecuado y errores/estados con
  `role="alert"`/`role="status"` y `aria-live`.
- `Button` `loading` expone `aria-busy` y texto oculto para lectores.
- Iconos decorativos con `aria-hidden="true"`.
- `lang="es"` en `<html>`.

## 4. Área táctil y movimiento (2.5.8, 2.3.3)

- Botones `sm` ≥ 36 px de alto, `md` 44 px, `lg` 48 px; enlaces de navegación
  `min-h-11` (44 px). Cumple el mínimo 24×24 px y recomienda 44×44 px.
- `@media (prefers-reduced-motion: reduce)` desactiva animaciones y transiciones;
  `Progress` usa `motion-reduce:transition-none`.
- Tipografía relativa (rem/em) y sin alturas fijas que impidan zoom al 200 %.

## 5. Verificación manual realizada

- Revisión de `tailwind.config.ts`: hex exactos `#2F6B57`, `#C97B5A`,
  `#FAF8F4`, `#1F2421` y escalas semánticas.
- Revisión de `src/app/globals.css` y `src/app/layout.tsx`: variables
  `--font-sans` (Inter) y `--font-serif` (Lora), aplicadas en `<body>`.
- Página demo `/tailwind-check`: muestra tipografías, paleta, variantes de
  `Button`/`Badge`, `Card`, `Progress value={50}` y `Dialog` funcional.
- Navegación con teclado y lector en la demo: orden lógico, foco visible,
  apertura/cierre de diálogo con Tab/Escape y retorno de foco.
- Rutas: `/`, `/login`, `/register`, `/verify-email`, `/tailwind-check` y
  `/profesional` responden 200; `/dashboard`, `/chat` y `/perfil-privado`
  redirigen a `/login` sin sesión.
- Enlaces a login y registro presentes en Header, Footer, landing y páginas de
  auth.

## 6. Pendientes fuera de alcance P5

- Pruebas automatizadas con `axe-core`/Playwright (se incorporan con la suite
  E2E del proyecto).
- Revisión con lector de pantalla NVDA/VoiceOver en dispositivo real.
- Traducción de textos a archivos de mensajes (`next-intl`).
