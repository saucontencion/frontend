"use client";
import React from "react";
import { ThemeProvider } from "../context/ThemeProvider";

interface CartProviderProps {
    children: React.ReactNode;
}

const ThemeMProvider: React.FC<CartProviderProps> = ({ children }) => {
    return <ThemeProvider>{children}</ThemeProvider>;
};

export default ThemeMProvider;