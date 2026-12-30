import ButtonAuth from "@/components/ButtonAuth";
import { SignInResend } from "@/components/siginresend";
import SignIn from "@/components/signin";
import UserAvatar from "@/components/UserAvatar";
import Link from "next/link";

export default function Homepage() {
  return (
    <div className="container py-5">
      {/* Hero Section */}
      <div className="row justify-content-center text-center mb-5 animate-fade-in">
        <div className="col-lg-8">
          <div className="mb-3">
            <span className="badge-pill">
              ✨ Fullstack Next.js & WebRTC
            </span>
          </div>
          <h1 className="display-4 fw-bold mb-3">
            Explora la plataforma <span className="text-gradient">moderna e interactiva</span>
          </h1>
          <p className="lead mb-4" style={{ color: "var(--text-muted)" }}>
            Comunícate en tiempo real con WebSockets, llamadas P2P mediante WebRTC, autenticación avanzada con NextAuth y NestJS backend.
          </p>

          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link href="/chat" className="btn-custom-primary">
              🚀 Ir al Chat P2P
            </Link>
            <Link href="/dashboard" className="btn-custom-outline">
              📊 Ver Dashboard
            </Link>
            <Link href="/perfil-privado" className="btn-custom-outline">
              🔒 Perfil Privado
            </Link>
          </div>
        </div>
      </div>

      {/* User Info / Session Section */}
      <div className="row justify-content-center mb-5">
        <div className="col-lg-8">
          <div className="glass-card p-4">
            <h3 className="h5 mb-3 fw-bold">Estado de Sesión</h3>
            <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
              <UserAvatar />
            </div>
            <div className="p-3 rounded-3" style={{ background: "var(--primary-light)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <ButtonAuth />
            </div>
          </div>
        </div>
      </div>

      {/* Auth Methods Grid */}
      <div className="row justify-content-center g-4">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-4 h-100">
            <h4 className="h5 fw-bold mb-3 text-primary">Acceso con Google</h4>
            <p className="small mb-3">Autentícate de forma rápida y segura utilizando tu cuenta de Google.</p>
            <SignIn />
          </div>
        </div>

        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-4 h-100">
            <h4 className="h5 fw-bold mb-3 text-primary">Magic Link (Resend)</h4>
            <p className="small mb-3">Recibe un enlace de acceso directo en tu correo electrónico corporativo o personal.</p>
            <SignInResend />
          </div>
        </div>
      </div>
    </div>
  );
}
