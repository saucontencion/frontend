import { auth } from "@/auth";
import { sign } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET_nest as string;

// Emite un JWT efímero { sub } para el handshake del gateway WS de Nest.
// Solo cruza el sub opaco; Nest resuelve usuario y rol por authSub.
export async function GET() {
  const session = await auth();
  const sub = session?.user?.id;

  if (!sub) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = sign({ sub }, JWT_SECRET, { expiresIn: "1m" });

  return Response.json(
    { token },
    { headers: { "Cache-Control": "no-store" } },
  );
}
