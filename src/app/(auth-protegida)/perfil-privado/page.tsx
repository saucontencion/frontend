"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function errorMessage(status: number, fallback?: string) {
  if (status === 401) return "Tu sesión expiró. Vuelve a iniciar sesión.";
  if (status === 429) return "Demasiados intentos. Espera un minuto.";
  if (status === 502 || status === 503 || status === 504) {
    return "El servicio de bienestar no está disponible en este momento. Intenta de nuevo.";
  }
  return fallback || "No se pudo completar la operación.";
}

const PerfilPrivado = () => {
  const { data: session } = useSession();
  const [confirmEmail, setConfirmEmail] = useState("");
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sessionEmail = session?.user?.email ?? "";
  const canDelete =
    Boolean(sessionEmail) &&
    normalizeEmail(confirmEmail) === normalizeEmail(sessionEmail);

  async function handleExport() {
    setError(null);
    setStatus(null);
    setExporting(true);
    try {
      const res = await fetch("/api/account/export", { cache: "no-store" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errorMessage(res.status, data.error));
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `florece-datos-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setStatus("Exportación descargada.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo exportar.");
    } finally {
      setExporting(false);
    }
  }

  async function handleDelete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canDelete) return;

    setError(null);
    setStatus(null);
    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errorMessage(res.status, data.error));
      }

      await signOut({ callbackUrl: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo borrar la cuenta.");
      setDeleting(false);
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="glass-card p-5 text-center animate-fade-in">
            <div className="mb-4">
              <div
                className="mx-auto"
                style={{
                  width: "80px",
                  height: "80px",
                  background: "var(--primary-gradient)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2rem",
                }}
              >
                👤
              </div>
            </div>
            <span className="badge-pill mb-3">Perfil Privado</span>
            <h2 className="fw-bold mb-3">{session?.user?.name || "Invitado"}</h2>
            <p className="mb-4" style={{ color: "var(--text-muted)" }}>
              {session?.user?.email}
            </p>

            <div className="d-flex justify-content-center gap-3 flex-wrap mb-4">
              <Link href="/dashboard" className="btn-custom-primary">
                Ir al Dashboard
              </Link>
              <Link href="/chat" className="btn-custom-outline">
                Ir al Chat
              </Link>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            {status && (
              <div className="alert alert-success" role="status">
                {status}
              </div>
            )}
          </div>

          <div className="glass-card p-4 mt-4">
            <h3 className="h5 fw-bold mb-2">Exportar mis datos</h3>
            <p className="mb-3" style={{ color: "var(--text-muted)" }}>
              Descarga un JSON con tu perfil de cuenta y tus datos de bienestar.
            </p>
            <button
              type="button"
              className="btn-custom-outline"
              onClick={handleExport}
              disabled={exporting}
            >
              {exporting ? "Exportando..." : "Exportar datos"}
            </button>
          </div>

          <div className="glass-card p-4 mt-4">
            <h3 className="h5 fw-bold mb-2 text-danger">Borrar mi cuenta</h3>
            <p className="mb-3" style={{ color: "var(--text-muted)" }}>
              Esta acción es irreversible: elimina tu identidad y credenciales, y
              solicita al servicio de bienestar borrar o anonimizar tus datos.
            </p>
            <form onSubmit={handleDelete}>
              <label htmlFor="confirm-email" className="form-label">
                Escribe tu correo para confirmar:{" "}
                <strong>{sessionEmail}</strong>
              </label>
              <input
                id="confirm-email"
                type="email"
                className="form-control mb-3"
                value={confirmEmail}
                onChange={(e) => setConfirmEmail(e.target.value)}
                autoComplete="off"
                required
                disabled={deleting}
              />
              <button
                type="submit"
                className="btn-custom-danger"
                disabled={!canDelete || deleting}
              >
                {deleting ? "Borrando cuenta..." : "Borrar cuenta definitivamente"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerfilPrivado;
