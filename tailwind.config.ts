import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/providers/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Bootstrap sigue siendo la base visual existente: evitamos el reset global
  // de Tailwind para no pisar sus estilos ni los tokens de globals.css.
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        // Tokens de marca (19-manual-de-marca-y-voz.md)
        brand: {
          DEFAULT: "#2F6B57",
          50: "#EEF5F2",
          100: "#D7E7DF",
          200: "#A8C3B5",
          300: "#7FA893",
          400: "#5A8C76",
          500: "#3F7A64",
          600: "#2F6B57",
          700: "#255647",
          800: "#1D4438",
          900: "#16332A",
        },
        terracota: {
          DEFAULT: "#C97B5A",
          50: "#FBF1EC",
          100: "#F3DED4",
          200: "#E8C4B2",
          300: "#DDA48B",
          400: "#D28E70",
          500: "#C97B5A",
          600: "#A96143",
          700: "#874D35",
          800: "#653A28",
          900: "#47281C",
        },
        marfil: {
          DEFAULT: "#FAF8F4",
          50: "#FEFDFB",
          100: "#FAF8F4",
          200: "#F1ECE3",
          300: "#E5DED1",
          400: "#D5CCBB",
          500: "#BEB3A0",
        },
        carbon: {
          DEFAULT: "#1F2421",
          50: "#F2F4F3",
          100: "#DDE2DF",
          200: "#BCC5C0",
          300: "#919E97",
          400: "#6B7A72",
          500: "#4C5B53",
          600: "#39463F",
          700: "#2B3530",
          800: "#1F2421",
          900: "#141815",
        },
        // Escalas semánticas
        success: {
          DEFAULT: "#3F8F6B",
          soft: "#E7F4EE",
          border: "#B7DFCC",
          foreground: "#141815",
        },
        warning: {
          DEFAULT: "#B7791F",
          soft: "#FBF3E4",
          border: "#EAD3A7",
          foreground: "#141815",
        },
        danger: {
          DEFAULT: "#B42318",
          soft: "#FBE9E7",
          border: "#F0BDB8",
          foreground: "#FFFFFF",
        },
        info: {
          DEFAULT: "#4A6FA5",
          soft: "#EAF0F8",
          border: "#BFD0E7",
          foreground: "#FFFFFF",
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
