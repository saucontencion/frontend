import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/providers/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // El modo oscuro se activa con la clase `.dark-mode` que ThemeProvider aplica al body.
  darkMode: ["selector", ".dark-mode"],
  // Bootstrap sigue siendo la base visual existente: evitamos el reset global
  // de Tailwind para no pisar sus estilos ni los tokens de globals.css.
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        // Tokens de marca P5 (19-manual-de-marca-y-voz.md), mapeados a variables
        // CSS para que respondan a `.dark-mode` desde globals.css.
        brand: {
          DEFAULT: "rgb(var(--p5-brand-600) / <alpha-value>)",
          50: "rgb(var(--p5-brand-50) / <alpha-value>)",
          100: "rgb(var(--p5-brand-100) / <alpha-value>)",
          200: "rgb(var(--p5-brand-200) / <alpha-value>)",
          300: "rgb(var(--p5-brand-300) / <alpha-value>)",
          400: "rgb(var(--p5-brand-400) / <alpha-value>)",
          500: "rgb(var(--p5-brand-500) / <alpha-value>)",
          600: "rgb(var(--p5-brand-600) / <alpha-value>)",
          700: "rgb(var(--p5-brand-700) / <alpha-value>)",
          800: "rgb(var(--p5-brand-800) / <alpha-value>)",
          900: "rgb(var(--p5-brand-900) / <alpha-value>)",
        },
        terracota: {
          DEFAULT: "rgb(var(--p5-terracota-500) / <alpha-value>)",
          50: "rgb(var(--p5-terracota-50) / <alpha-value>)",
          100: "rgb(var(--p5-terracota-100) / <alpha-value>)",
          200: "rgb(var(--p5-terracota-200) / <alpha-value>)",
          300: "rgb(var(--p5-terracota-300) / <alpha-value>)",
          400: "rgb(var(--p5-terracota-400) / <alpha-value>)",
          500: "rgb(var(--p5-terracota-500) / <alpha-value>)",
          600: "rgb(var(--p5-terracota-600) / <alpha-value>)",
          700: "rgb(var(--p5-terracota-700) / <alpha-value>)",
          800: "rgb(var(--p5-terracota-800) / <alpha-value>)",
          900: "rgb(var(--p5-terracota-900) / <alpha-value>)",
        },
        marfil: {
          DEFAULT: "rgb(var(--p5-marfil-100) / <alpha-value>)",
          50: "rgb(var(--p5-marfil-50) / <alpha-value>)",
          100: "rgb(var(--p5-marfil-100) / <alpha-value>)",
          200: "rgb(var(--p5-marfil-200) / <alpha-value>)",
          300: "rgb(var(--p5-marfil-300) / <alpha-value>)",
          400: "rgb(var(--p5-marfil-400) / <alpha-value>)",
          500: "rgb(var(--p5-marfil-500) / <alpha-value>)",
        },
        carbon: {
          DEFAULT: "rgb(var(--p5-carbon-800) / <alpha-value>)",
          50: "rgb(var(--p5-carbon-50) / <alpha-value>)",
          100: "rgb(var(--p5-carbon-100) / <alpha-value>)",
          200: "rgb(var(--p5-carbon-200) / <alpha-value>)",
          300: "rgb(var(--p5-carbon-300) / <alpha-value>)",
          400: "rgb(var(--p5-carbon-400) / <alpha-value>)",
          500: "rgb(var(--p5-carbon-500) / <alpha-value>)",
          600: "rgb(var(--p5-carbon-600) / <alpha-value>)",
          700: "rgb(var(--p5-carbon-700) / <alpha-value>)",
          800: "rgb(var(--p5-carbon-800) / <alpha-value>)",
          900: "rgb(var(--p5-carbon-900) / <alpha-value>)",
        },
        // Escalas semánticas
        success: {
          DEFAULT: "rgb(var(--p5-success) / <alpha-value>)",
          soft: "rgb(var(--p5-success-soft) / <alpha-value>)",
          border: "rgb(var(--p5-success-border) / <alpha-value>)",
          foreground: "rgb(var(--p5-success-foreground) / <alpha-value>)",
          strong: "rgb(var(--p5-success-strong) / <alpha-value>)",
        },
        warning: {
          DEFAULT: "rgb(var(--p5-warning) / <alpha-value>)",
          soft: "rgb(var(--p5-warning-soft) / <alpha-value>)",
          border: "rgb(var(--p5-warning-border) / <alpha-value>)",
          foreground: "rgb(var(--p5-warning-foreground) / <alpha-value>)",
          strong: "rgb(var(--p5-warning-strong) / <alpha-value>)",
        },
        danger: {
          DEFAULT: "rgb(var(--p5-danger) / <alpha-value>)",
          soft: "rgb(var(--p5-danger-soft) / <alpha-value>)",
          border: "rgb(var(--p5-danger-border) / <alpha-value>)",
          foreground: "rgb(var(--p5-danger-foreground) / <alpha-value>)",
          strong: "rgb(var(--p5-danger-strong) / <alpha-value>)",
        },
        info: {
          DEFAULT: "rgb(var(--p5-info) / <alpha-value>)",
          soft: "rgb(var(--p5-info-soft) / <alpha-value>)",
          border: "rgb(var(--p5-info-border) / <alpha-value>)",
          foreground: "rgb(var(--p5-info-foreground) / <alpha-value>)",
          strong: "rgb(var(--p5-info-strong) / <alpha-value>)",
        },
        action: {
          primary: "rgb(var(--p5-action-primary) / <alpha-value>)",
          "primary-hover": "rgb(var(--p5-action-primary-hover) / <alpha-value>)",
          "primary-active": "rgb(var(--p5-action-primary-active) / <alpha-value>)",
          "primary-border": "rgb(var(--p5-action-primary-border) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        serif: ["var(--font-serif)", "Lora", "Georgia", "serif"],
      },
      borderRadius: {
        brand: "12px",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(31, 36, 33, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
