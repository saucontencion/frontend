import NextAuth from "next-auth";
import authConfig from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  if (!req.auth && req.nextUrl.pathname !== "/login") {
    const newUrl = new URL("/login", req.nextUrl.origin);
    return Response.redirect(newUrl);
  }
});

export const config = {
  // Aplica el middleware a la ruta "/chat"
  matcher: ["/chat/:path*",
    "/perfil-privado/:path*",
    "/api/nestjs/:path*",
    "/dashboard",
  ],
};
