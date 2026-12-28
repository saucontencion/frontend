"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(emailParam);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSent(false);

    const res = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = (await res.json().catch(() => null)) as { error?: string } | null;

    if (!res.ok) {
      setError(data?.error ?? "No se pudo reenviar el correo");
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-5 animate-fade-in">
            <div className="text-center mb-4">
              <span className="badge-pill mb-2">✉️ Verificación</span>
              <h2 className="fw-bold">Revisa tu correo</h2>
              <p className="small" style={{ color: "var(--text-muted)" }}>
                Te enviamos un enlace para verificar tu cuenta. Si no lo encuentras,
                revisa spam o pide otro.
              </p>
            </div>

            <form onSubmit={handleResend} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label fw-medium small">Correo Electrónico</label>
                <input
                  type="email"
                  placeholder="tu@ejemplo.com"
                  name="email"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              {sent && (
                <div className="alert alert-success mb-0 py-2 rounded-3 small">
                  Si la cuenta existe y no está verificada, reenviamos el correo.
                </div>
              )}

              {error && (
                <div className="alert alert-danger mb-0 py-2 rounded-3 small">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-custom-primary w-100"
                disabled={loading}
              >
                {loading ? "Enviando..." : "Reenviar correo"}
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

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center">Cargando...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
