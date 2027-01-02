"use client";

import { useState } from "react";
import Link from "next/link";

const RegisterPage = () => {
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);
  const [emailFailed, setEmailFailed] = useState(false);
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors([]);
    setSuccess(null);
    setEmailFailed(false);
    setLoading(true);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const responseAPI = (await res.json().catch(() => null)) as {
      error?: string;
      emailSent?: boolean;
    } | null;

    if (!res.ok) {
      setErrors([responseAPI?.error ?? "No se pudo completar el registro"]);
      setLoading(false);
      return;
    }

    if (responseAPI?.emailSent === false) {
      setEmailFailed(true);
      setSuccess("Cuenta creada.");
    } else {
      setSuccess(
        "Cuenta creada. Revisa tu correo y verifica tu cuenta antes de iniciar sesión."
      );
    }
    setLoading(false);
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-5 animate-fade-in">
            <div className="text-center mb-4">
              <span className="badge-pill mb-2">📝 Registro</span>
              <h2 className="fw-bold">Crea tu cuenta</h2>
              <p className="small" style={{ color: "var(--text-muted)" }}>
                Comienza a experimentar la comunicación P2P.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label htmlFor="register-name" className="form-label fw-medium small">Nombre</label>
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Tu nombre"
                  name="name"
                  className="form-control"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="register-email" className="form-label fw-medium small">Correo Electrónico</label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="tu@ejemplo.com"
                  name="email"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="register-password" className="form-label fw-medium small">Contraseña</label>
                <input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  name="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                />
              </div>

              {emailFailed && (
                <div className="alert alert-warning mb-0 py-2 rounded-3 small">
                  Cuenta creada, pero no pudimos enviar el correo de verificación.{" "}
                  <Link
                    href={`/verify-email?email=${encodeURIComponent(email)}`}
                    style={{ fontWeight: 600 }}
                  >
                    Reintentar envío
                  </Link>
                </div>
              )}

              {success && !emailFailed && (
                <div className="alert alert-success mb-0 py-2 rounded-3 small" role="status" aria-live="polite">
                  {success}{" "}
                  <Link href="/login" style={{ fontWeight: 600 }}>
                    Ir a iniciar sesión
                  </Link>{" "}
                  ·{" "}
                  <Link
                    href={`/verify-email?email=${encodeURIComponent(email)}`}
                    style={{ fontWeight: 600 }}
                  >
                    Reenviar correo
                  </Link>
                </div>
              )}

              {errors.length > 0 && (
                <div className="alert alert-danger mb-0 py-2 rounded-3" role="alert" aria-live="polite">
                  <ul className="mb-0 small">
                    {errors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="submit"
                className="btn-custom-primary w-100"
                disabled={loading}
              >
                {loading ? "Registrando..." : "Registrarme"}
              </button>
            </form>

            <div className="text-center mt-4 small">
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Inicia sesión aquí
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;