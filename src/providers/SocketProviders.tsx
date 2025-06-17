"use client";

import { ContextProvider } from "./../context/socketPeer.mjs";

interface CartProviderProps {
    children: React.ReactNode;
}

const Provider: React.FC<CartProviderProps> = ({ children }) => {
    return <ContextProvider>{children}</ContextProvider>;
};

export default Provider;