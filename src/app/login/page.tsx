"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

const LoginPage = () => {
  const [errors, setErrors] = useState<string[]>([]);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors([]);
    setLoading(true);

    const responseNextAuth = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (responseNextAuth?.error) {
      setErrors(responseNextAuth.error.split(","));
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
            <div className="text-center mb-4">
              <span className="badge-pill mb-2">🔐 Autenticación</span>
              <h2 className="fw-bold">Bienvenido de nuevo</h2>
              <p className="small" style={{ color: "var(--text-muted)" }}>
                Ingresa tus credenciales para continuar.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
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

              {errors.length > 0 && (
                <div className="alert alert-danger mb-0 py-2 rounded-3">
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
};

export default LoginPage;