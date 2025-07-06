"use client";
import { useTheme } from "./../context/ThemeProvider.mjs";

const ThemeToggleButton = () => {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <button
      onClick={toggleDarkMode}
      className={`toggle-button ${darkMode ? 'toggle-light' : 'toggle-dark'}`}
    >
      {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
    </button>
  );
};

export default ThemeToggleButton;