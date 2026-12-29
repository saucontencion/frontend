"use client";

import React, { useState } from "react";

const ChatForm = ({
  onSendMessage,
  disabled = false,
}: {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}) => {
  const [message, setMessage] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (message.trim() !== "") {
      onSendMessage(message);
      setMessage("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mt-4 items-center">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={disabled}
        className="flex-1 px-4 py-3 rounded-full border-2 focus:outline-none transition-all"
        style={{
          background: "var(--input-bg)",
          color: "var(--text-main)",
          borderColor: "var(--input-border)",
          outline: "none"
        }}
        placeholder={disabled ? "Conectando llamada..." : "Escribe tu mensaje..."}
      />
      <button
        type="submit"
        disabled={disabled || !message.trim()}
        style={{
            background: "var(--primary-gradient)",
            color: "white",
            border: "none",
            borderRadius: "50%",
            width: "48px",
            height: "48px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 14px rgba(79, 70, 229, 0.35)",
            transition: "all 0.2s ease",
            opacity: !disabled && message.trim() ? 1 : 0.5,
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.05)"
            e.currentTarget.style.boxShadow = "0 6px 20px rgba(79, 70, 229, 0.45)"
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)"
        }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
      </button>
    </form>
  );
};

export default ChatForm;