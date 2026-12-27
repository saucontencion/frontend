"use client";

import { useState } from "react";

const SetPasswordForm = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        message?: string | string[];
      } | null;

      if (!res.ok) {
        const raw = data?.error ?? data?.message;
        const message = Array.isArray(raw) ? raw.join(", ") : raw;
        setError(message ?? "No se pudo actualizar la contraseña");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setSuccess("Contraseña configurada. Ya puedes iniciar sesión con credenciales.");
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card p-4">
      <h5 className="fw-bold mb-3">Configurar contraseña</h5>
      <p className="small mb-3" style={{ color: "var(--text-muted)" }}>
        Úsala para iniciar sesión con correo y contraseña.
      </p>
      <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
        <input
          type="password"
          name="password"
          placeholder="Nueva contraseña"
          className="form-control"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={6}
          maxLength={72}
          required
        />
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirmar contraseña"
          className="form-control"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          minLength={6}
          maxLength={72}
          required
        />
        {error && <div className="alert alert-danger mb-0 py-2 rounded-3 small">{error}</div>}
        {success && <div className="alert alert-success mb-0 py-2 rounded-3 small">{success}</div>}
        <button type="submit" className="btn-custom-primary" disabled={loading}>
          {loading ? "Guardando..." : "Guardar contraseña"}
        </button>
      </form>
    </div>
  );
};

export default SetPasswordForm;
