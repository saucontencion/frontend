import React from "react";

interface ChatMessageProps {
  sender: string;
  message: string;
  isOwnMessage: boolean;
}

const ChatMessage = ({ sender, message, isOwnMessage }: ChatMessageProps) => {
  const isSystemMessage = sender === "system";
  const senderInitial = sender === "yo" ? "Yo" : sender;

  return (
    <div
      className={`flex mb-3 ${
        isSystemMessage
          ? "justify-center"
          : isOwnMessage
          ? "justify-end"
          : "justify-start"
      }`}
    >
      <div
        className={`max-w-[75%] px-3 py-2 rounded-2xl shadow-sm ${
          isSystemMessage
            ? "bg-transparent text-center text-xs"
            : isOwnMessage
            ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-br-md"
            : "glass-card text-gray-800 dark:text-gray-100 rounded-bl-md"
        }`}
      >
        {!isSystemMessage && !isOwnMessage && (
          <p className="text-xs font-bold mb-1 text-indigo-600 dark:text-indigo-400">
            {senderInitial}
          </p>
        )}
        <p className="text-[15px] leading-relaxed break-words" style={{wordBreak: "break-word", whiteSpace: "pre-wrap"}}>{message}</p>
        <span className="text-[10px] opacity-60 float-right ml-2 mt-1">
          {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
};

export default ChatMessage;