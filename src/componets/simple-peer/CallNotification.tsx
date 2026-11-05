"use client";
import { useContextHook } from "@/context/socketPeer";
import style from "./CallNotification.module.css";

export default function CallNotification() {
  const { ongoingCall, handleJoinCall, handleHungup } = useContextHook();
  if (!ongoingCall?.isRinging) return null;

  const callerName = ongoingCall?.name || "Alguien";
  const callerAvatar = ongoingCall?.avatar || "👤";

  return (
    <div className={style.wrapper}>
      <div className={style.card}>
        <div className={style.header}>
          <span style={{ fontSize: "2rem" }}>{callerAvatar}</span>
          <p className="mb-0 mt-2">{callerName}</p>
        </div>
        <p className={style.message}>Te está llamando...</p>
        <div className={style.actions}>
          <button
            onClick={() => {
              handleJoinCall(ongoingCall);
            }}
            className={style.acceptButton}
          >
            ✅ ACEPTAR
          </button>
          <button
            onClick={() =>
              handleHungup({ ongoingCall: ongoingCall ? ongoingCall : undefined, isEmitHangup: true })
            }
            className={style.declineButton}
          >
            ❌ RECHAZAR
          </button>
        </div>
      </div>
    </div>
  );
}