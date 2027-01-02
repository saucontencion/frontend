"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import SetPasswordForm from "@/components/SetPasswordForm";
import { nestApi } from "@/lib/api-client";

const Dashboard = () => {
  const { data: session, status } = useSession();
  const [datares, setdatares] = useState<{ id: number; name: string }[]>();
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3" style={{ color: "var(--text-muted)" }}>
          Cargando tu panel...
        </p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container py-5">
        <div className="glass-card p-5 text-center">
          <h3 className="fw-bold text-danger">Acceso Denegado</h3>
          <p className="mb-3" style={{ color: "var(--text-muted)" }}>
            Necesitas estar autenticado para ver esta sección.
          </p>
        </div>
      </div>
    );
  }

  const getCats = async () => {
    setError(null);
    try {
      const data = await nestApi.get<{ id: number; name: string }[]>("cats");
      setdatares(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo obtener la respuesta del backend."
      );
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <div className="glass-card p-4 mb-4 animate-fade-in">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div>
                <span className="badge-pill mb-2">📊 Dashboard</span>
                <h2 className="fw-bold mb-1">Hola, {session.user?.name || "Explorador"} 👋</h2>
                <p className="mb-0 small" style={{ color: "var(--text-muted)" }}>
                  {session.user?.email}
                </p>
              </div>
              <div className="d-flex gap-2">
                <button onClick={getCats} className="btn-custom-primary">
                  🐱 Obtener Gatos
                </button>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <SetPasswordForm />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="glass-card p-4 h-100">
                <h5 className="fw-bold mb-3">Datos de Sesión</h5>
                <pre className="terminal-block">
                  <code>{JSON.stringify(session, null, 2)}</code>
                </pre>
              </div>
            </div>
            <div className="col-md-6">
              <div className="glass-card p-4 h-100">
                <h5 className="fw-bold mb-3">Datos del Backend (NestJS)</h5>
                {error && (
                  <div className="alert alert-danger small" role="alert">
                    {error}
                  </div>
                )}
                {datares ? (
                  <pre className="terminal-block">
                    <code>{JSON.stringify(datares, null, 2)}</code>
                  </pre>
                ) : (
                  <div className="text-center py-5" style={{ color: "var(--text-light)" }}>
                    <p className="mb-0">Presiona &quot;Obtener Gatos&quot; para ver la respuesta del backend.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;