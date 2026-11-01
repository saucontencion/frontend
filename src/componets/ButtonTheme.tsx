"use client";
import { useTheme } from "./../context/ThemeProvider.mjs";

const ThemeToggleButton = () => {
  const { darkMode, toggleDarkMode } = useTheme() as unknown as {
    darkMode: boolean;
    toggleDarkMode: () => void;
  };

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