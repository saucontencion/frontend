"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Link from "next/link";

function LoginContent() {
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified") === "1";
  const errorParam = searchParams.get("error");

  const verificationError =
    errorParam === "token_invalido"
      ? "El enlace de verificación es inválido o expiró."
      : errorParam === "verificacion_fallida"
        ? "No se pudo verificar el correo. Intenta de nuevo."
        : errorParam === "reclamacion_fallida"
          ? "No se pudo reclamar la cuenta. Intenta de nuevo."
          : errorParam === "vinculacion_fallida"
            ? "No se pudo vincular la cuenta de Google. Intenta de nuevo."
            : errorParam === "cuenta_vinculada"
              ? "Esa cuenta de Google ya está vinculada a otro usuario."
              : errorParam === "OAuthAccountNotLinked"
                ? "Ese correo ya tiene una cuenta. Inicia con tu método original."
                : errorParam === "AccessDenied"
                  ? "No se pudo iniciar sesión con ese proveedor."
                  : null;

  const [errors, setErrors] = useState<string[]>(
    verificationError ? [verificationError] : []
  );
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors([]);
    setUnverifiedEmail(null);
    setLoading(true);

    const responseNextAuth = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (responseNextAuth?.error) {
      if (responseNextAuth.code === "email_no_verificado") {
        setUnverifiedEmail(email);
        setErrors(["Tu correo aún no está verificado."]);
      } else if (responseNextAuth.code === "usuario_no_existe") {
        setErrors(["El usuario no existe."]);
      } else if (responseNextAuth.code === "credenciales_invalidas") {
        setErrors(["Correo o contraseña incorrectos."]);
      } else {
        setErrors(["No se pudo iniciar sesión. Intenta de nuevo."]);
      }
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-5 animate-fade-in">
            {verified && (
              <div className="alert alert-success py-2 rounded-3 small text-center">
                Correo verificado. Ya puedes iniciar sesión.
              </div>
            )}

            <div className="text-center mb-4">
              <span className="badge-pill mb-2">🔐 Autenticación</span>
              <h2 className="fw-bold">Bienvenido de nuevo</h2>
              <p className="small" style={{ color: "var(--text-muted)" }}>
                Ingresa tus credenciales para continuar.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label htmlFor="login-email" className="form-label fw-medium small">Correo Electrónico</label>
                <input
                  id="login-email"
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
                <label htmlFor="login-password" className="form-label fw-medium small">Contraseña</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  name="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              {errors.length > 0 && (
                <div className="alert alert-danger mb-0 py-2 rounded-3" role="alert" aria-live="polite">
                  <ul className="mb-0 small">
                    {errors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                  {unverifiedEmail && (
                    <div className="small mt-1">
                      <Link
                        href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                        style={{ fontWeight: 600 }}
                      >
                        Reenviar correo de verificación
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="btn-custom-primary w-100"
                disabled={loading}
              >
                {loading ? "Iniciando..." : "Iniciar Sesión"}
              </button>
            </form>

            <div className="text-center mt-4 small">
              ¿No tienes cuenta?{" "}
              <Link href="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Regístrate aquí
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center">Cargando...</div>}>
      <LoginContent />
    </Suspense>
  );
}