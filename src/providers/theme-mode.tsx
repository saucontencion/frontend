"use client";

import { ThemeProvider } from "./../context/ThemeProvider.mjs";

interface CartProviderProps {
    children: React.ReactNode;
}

const ThemeMProvider: React.FC<CartProviderProps> = ({ children }) => {
    return <ThemeProvider>{children}</ThemeProvider>;
};

export default ThemeMProvider;