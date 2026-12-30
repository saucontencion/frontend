import { sign } from "jsonwebtoken";

export const USER_TOKEN_ISSUER = "frontend-bff";
export const USER_TOKEN_AUDIENCE = "nestjs-api";
export const USER_TOKEN_TTL_SECONDS = 300;

// Firma un JWT corto para llamadas BFF -> Nest / handshake WS.
// Solo cruza el sub opaco; Nest resuelve usuario y rol desde su BD.
export function signUserToken(sub: string): string | null {
  const secret = process.env.JWT_SECRET_nest;
  if (!secret) {
    return null;
  }

  return sign({ sub }, secret, {
    algorithm: "HS256",
    expiresIn: USER_TOKEN_TTL_SECONDS,
    issuer: USER_TOKEN_ISSUER,
    audience: USER_TOKEN_AUDIENCE,
  });
}
