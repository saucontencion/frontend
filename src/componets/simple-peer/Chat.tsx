"use client";

import ChatForm from "@/componets/ChatForm";
import ChatMessage from "@/componets/ChatMessage";
import { useContextHook } from "@/context/socketPeer.mjs";

type PeerMessage = {
  sender: string;
  text: string;
};

export default function Chat() {
  const { emitPData, peerOnData, ongoingCall } = useContextHook();

  const messages = (peerOnData ?? []) as PeerMessage[];

  return (
    <section className="mx-auto mt-6 w-full max-w-3xl px-4">
      <h2 className="mb-2 text-xl font-bold">Chat P2P</h2>

      {!ongoingCall && (
        <p className="mb-2 text-sm text-gray-500">
          Selecciona un usuario en línea para iniciar una llamada y habilitar el
          chat.
        </p>
      )}

      <div className="h-[400px] overflow-y-auto rounded-lg border-2 border-gray-300 bg-gray-100 p-4">
        {messages.length === 0 ? (
          <p className="text-sm text-gray-500">Aún no hay mensajes.</p>
        ) : (
          messages.map((msg, index) => (
            <ChatMessage
              key={index}
              sender={msg.sender}
              message={msg.text}
              isOwnMessage={msg.sender === "yo"}
            />
          ))
        )}
      </div>

      <ChatForm onSendMessage={emitPData} />
    </section>
  );
}
