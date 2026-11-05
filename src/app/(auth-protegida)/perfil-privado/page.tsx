"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";

const PerfilPrivado = () => {
  const { data: session } = useSession();

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-6">
          <div className="glass-card p-5 text-center animate-fade-in">
            <div className="mb-4">
              <div className="mx-auto" style={{ width: "80px", height: "80px", background: "var(--primary-gradient)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>
                👤
              </div>
            </div>
            <span className="badge-pill mb-3">Perfil Privado</span>
            <h2 className="fw-bold mb-3">{session?.user?.name || "Invitado"}</h2>
            <p className="mb-4" style={{ color: "var(--text-muted)" }}>
              {session?.user?.email}
            </p>

            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Link href="/dashboard" className="btn-custom-primary">
                Ir al Dashboard
              </Link>
              <Link href="/chat" className="btn-custom-outline">
                Ir al Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerfilPrivado;