"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type ThemeContextType = {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  toggleDarkMode: () => void;
};

export const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Evitar hydration mismatch
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Leer dark mode desde localStorage
  useEffect(() => {
    if (isClient) {
      const stored = localStorage.getItem('dark-mode');
      if (stored) {
        setDarkMode(stored === 'true');
      }
    }
  }, [isClient]);

  // Aplicar el tema al body
  useEffect(() => {
    if (isClient) {
      const body = document.body;
      if (darkMode) {
        body.classList.add("dark-mode");
      } else {
        body.classList.remove("dark-mode");
      }
      localStorage.setItem("dark-mode", String(darkMode));
    }
  }, [darkMode, isClient]);

  // Función para alternar el tema
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <ThemeContext.Provider 
      value={{
        darkMode,
        setDarkMode,
        toggleDarkMode
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

// Hook personalizado para usar el contexto
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error('useTheme debe ser usado dentro de un ThemeProvider');
  }
  return context;
};