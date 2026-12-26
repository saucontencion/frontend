import { auth } from "@/auth";
import { sign } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET_nest as string;
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export async function POST(_req: Request, { params }: { params: Promise<{ slugArr: string[] }> }) {
  const { slugArr } = await params;
  const slug = slugArr.join("/");

  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const lookupToken = sign({ email }, JWT_SECRET, { expiresIn: "1m" });
    const roleRes = await fetch(`${BACKEND_URL}/auth/role`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${lookupToken}`,
      },
      cache: "no-store",
    });

    if (!roleRes.ok) {
      const error = await roleRes.json().catch(() => null);
      return new Response(JSON.stringify(error ?? { error: "Could not resolve user role" }), {
        status: roleRes.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    const user = (await roleRes.json()) as { email?: string; role?: string };

    if (!user.role || user.email !== email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const token = sign({ email, role: user.role }, JWT_SECRET, { expiresIn: "1h" });

    const res = await fetch(`${BACKEND_URL}/${slug}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json().catch(() => null);
    return new Response(JSON.stringify(data ?? { error: "Invalid backend response" }), {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "el servidor backend no esta levando brooo" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
}