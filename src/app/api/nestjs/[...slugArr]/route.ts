import { sign } from "jsonwebtoken";

export async function POST(req: Request, { params }: { params: Promise<{ slugArr: string[] }> }) {
  const { slugArr } = await params;
  const slug = slugArr.join("/");
  console.log(slug);

  const { email, role } = await req.json();

  if (!email || !role) {
    return new Response(JSON.stringify({ error: "Email and role are required" }), {
      status: 400,
    });
  }

  const payload = { email, role };
  const token = sign(payload, process.env.JWT_SECRET_nest as string, { expiresIn: "1h" });

  if (!token) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${slug}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    return new Response(JSON.stringify(data), { status: 200 });
  } catch (error) {
    return new Response('el servidor backend no esta levando brooo', { status: 503 });
  }
}