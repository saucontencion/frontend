import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

// Configuración edge-safe: solo lo necesario para que el middleware
// valide la cookie JWT. Nada de adapter, BD, bcrypt ni providers Node.
export default {
  providers: [Google],
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
} satisfies NextAuthConfig;
