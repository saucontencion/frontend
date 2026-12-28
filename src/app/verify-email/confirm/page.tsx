"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function ConfirmEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("El enlace de verificación es inválido o expiró.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setError(data?.error ?? "No se pudo verificar el correo.");
        return;
      }

      router.push("/login?verified=1");
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-5 animate-fade-in">
            <div className="text-center mb-4">
              <span className="badge-pill mb-2">✉️ Verificación</span>
              <h2 className="fw-bold">Confirma tu correo</h2>
              <p className="small" style={{ color: "var(--text-muted)" }}>
                Ingresa la contraseña que usaste al registrarte para completar la
                verificación.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label fw-medium small">Contraseña</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  name="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="alert alert-danger mb-0 py-2 rounded-3 small">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-custom-primary w-100"
                disabled={loading || !token}
              >
                {loading ? "Verificando..." : "Verificar correo"}
              </button>
            </form>

            <div className="text-center mt-4 small">
              <Link href="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Volver a iniciar sesión
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center">Cargando...</div>}>
      <ConfirmEmailContent />
    </Suspense>
  );
}
