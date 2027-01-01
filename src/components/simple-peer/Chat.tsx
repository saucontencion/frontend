"use client";

import ChatForm from "@/components/ChatForm";
import ChatMessage from "@/components/ChatMessage";
import { useContextHook } from "@/context/socketPeer";

export default function Chat() {
  const {
    emitPData,
    peerOnData,
    ongoingCall,
    peerConnected,
    handleHungup,
    peerLoadError,
  } = useContextHook();

  const messages = peerOnData ?? [];
  const callStatus =
    ongoingCall?.status === "calling"
      ? "📞 Llamando..."
      : ongoingCall?.status === "active"
        ? "📞 En llamada"
        : ongoingCall
          ? "📞 Llamada entrante"
          : "Sin llamada activa";

  return (
    <div className="glass-card p-4 animate-fade-in">
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div>
          <h3 className="h5 fw-bold mb-0">Chat P2P</h3>
          <small style={{ color: "var(--text-muted)" }}>
            {callStatus}
          </small>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge-pill">
            {messages.length} msgs
          </span>
          {ongoingCall && (
            <button
              type="button"
              onClick={handleHungup}
              className="btn btn-danger btn-sm"
            >
              📞 Colgar
            </button>
          )}
        </div>
      </div>

      <div
        className="p-3 rounded-3 mb-3 small"
        role="note"
        aria-label="Aviso de privacidad del chat"
        style={{
          background: "rgba(79, 70, 229, 0.08)",
          border: "1px solid rgba(79, 70, 229, 0.2)",
          color: "var(--text-muted)",
        }}
      >
        <span aria-hidden="true">🔒</span> Chat privado P2P: los mensajes no se
        graban ni se almacenan en el servidor y no tienen historial; se pierden
        al finalizar la llamada.
      </div>

      {peerLoadError && (
        <div
          className="alert alert-danger d-flex align-items-center justify-content-between flex-wrap gap-2"
          role="alert"
        >
          <span>No se pudo cargar la llamada. Recargá la página.</span>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => window.location.reload()}
          >
            Recargar
          </button>
        </div>
      )}

      {!ongoingCall && (
        <div 
          className="p-3 rounded-3 mb-3 small"
          style={{ 
            background: "rgba(239, 68, 68, 0.08)", 
            border: "1px solid rgba(239, 68, 68, 0.2)",
            color: "var(--text-muted)"
          }}
        >
          ⚠️ Agregá un contacto y dale consentimiento (ambos deben hacerlo) para verlo en línea; luego seleccionalo para iniciar una llamada y habilitar el chat.
        </div>
      )}

      <div 
        className="overflow-y-auto rounded-3 p-3 mb-3"
        style={{ 
          height: "420px", 
          background: "var(--input-bg)",
          border: "1px solid var(--surface-border)",
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem"
        }}
      >
        {messages.length === 0 ? (
          <div className="d-flex align-items-center justify-content-center h-100" style={{color: "var(--text-light)" }}>
            <p className="mb-0 small">Aún no hay mensajes. ¡Escribe algo abajo!</p>
          </div>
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

      <ChatForm onSendMessage={emitPData} disabled={!peerConnected} />
    </div>
  );
}