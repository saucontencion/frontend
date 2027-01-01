import { auth } from "@/auth";
import { userExists } from "@/lib/active-user";
import { signUserToken } from "@/lib/user-jwt";

// Emite un JWT efímero { sub } para el handshake del gateway WS de Nest.
// Solo cruza el sub opaco; Nest resuelve usuario y rol por authSub.
export async function GET() {
  const session = await auth();
  const sub = session?.user?.id;

  if (!sub || !(await userExists(sub))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = signUserToken(sub);
  if (!token) {
    return Response.json({ error: "Auth not configured" }, { status: 500 });
  }

  return Response.json(
    { token },
    { headers: { "Cache-Control": "no-store" } },
  );
}
