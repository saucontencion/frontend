import { auth } from "@/auth";

export default auth((req) => {
  console.log('estoy en auth')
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