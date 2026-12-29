"use client";
import { useContextHook, OnlineUser } from "@/context/socketPeer";

const ListOnlineUsers = () => {
  const { onlineUsers, handleCall, socket } = useContextHook();
  const users = (onlineUsers ?? []) as OnlineUser[];

  if (users.length === 0) {
    return (
      <div className="glass-card p-4 text-center" style={{ margin: "1rem auto", maxWidth: "380px", color: "var(--text-muted)" }}>
        <p className="mb-0 small">No hay usuarios en línea con consentimiento mutuo</p>
      </div>
    );
  }

  const otherUsers = users.filter((u: OnlineUser) => u.socketId !== socket?.id);

  if (otherUsers.length === 0) {
    return (
      <div className="glass-card p-4 text-center" style={{ margin: "1rem auto", maxWidth: "380px", color: "var(--text-muted)" }}>
        <p className="mb-0 small">No hay otros usuarios en línea</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-3 animate-fade-in" style={{ margin: "1rem auto", maxWidth: "420px" }}>
      <h6 className="fw-bold mb-3 text-uppercase small" style={{ color: "var(--text-muted)" }}>
        👥 En Línea ({otherUsers.length})
      </h6>
      <div className="d-flex flex-column gap-2">
        {otherUsers.map((onlineUser: OnlineUser) => (
          <div
            key={onlineUser.socketId}
            onClick={() => handleCall(onlineUser)}
            style={{ cursor: "pointer" }}
            className="d-flex align-items-center justify-content-between p-3 rounded-3 transition-all"
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--primary-light)";
              e.currentTarget.style.transform = "translateX(4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.transform = "translateX(0)";
            }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  background: "var(--primary-gradient)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: 700
                }}
              >
                {(onlineUser.name || "?")[0]?.toUpperCase()}
              </div>
              <div>
                <div className="fw-medium small" style={{ color: "var(--text-main)" }}>
                  {onlineUser.name || "Anónimo"}
                </div>
                <div className="small" style={{ color: "var(--text-light)" }}>
                  Click para llamar
                </div>
              </div>
            </div>
            <span style={{ color: "var(--success)", fontSize: "1.2rem" }}>📞</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListOnlineUsers;