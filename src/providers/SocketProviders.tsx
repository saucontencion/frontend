"use client";
import React from "react";
import { ContextProvider } from "../context/socketPeer";

interface CartProviderProps {
    children: React.ReactNode;
}

const Provider: React.FC<CartProviderProps> = ({ children }) => {
    return <ContextProvider>{children}</ContextProvider>;
};

export default Provider;