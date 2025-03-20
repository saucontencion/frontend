import { sign } from "jsonwebtoken";

export async function POST(req: Request, {params}) {
  const {slugArr}:{slugArr:Array<string>} = await params
  const slug:string = slugArr.join("/")
  console.log(slug);
  
  // Obtenemos los datos del cliente, por ejemplo, del cuerpo de la solicitud
  const body = await req.json();
  const {email, role} = body
  
  // Verificamos si los datos esenciales fueron enviados
  if (!email || !role) {
    return new Response(JSON.stringify({ error: "Email and role are required" }), {
      status: 400,
    });
  }

  // Supón que aquí estamos validando el email y el role, o puedes validarlos contra una base de datos
  // Si la validación es correcta, generamos un token (aquí es solo un ejemplo de generación de un JWT)
  const payload = { email, role };

  // Aquí la variable JWT_SECRET_nest debe existir en tu entorno de ejecución
  const token = sign(payload, process.env.JWT_SECRET_nest as string, { expiresIn: "1h" });

  if (!token) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${slug}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), { status: 200 });
}
