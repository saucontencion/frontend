import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createEmailVerificationToken } from "@/app/lib/verification-token";
import { sendEmailVerification } from "@/app/lib/email";

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }

  const { email } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || !email.trim()) {
    return json({ error: "Correo inválido" }, 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const [user] = await db
      .select({ id: users.id, emailVerified: users.emailVerified })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (user && !user.emailVerified) {
      const token = await createEmailVerificationToken(normalizedEmail);
      const emailResult = await sendEmailVerification(normalizedEmail, token);
      if (!emailResult.ok) {
        console.error("Error enviando correo de verificación", await emailResult.text());
        return json({ error: "No se pudo enviar el correo de verificación" }, 502);
      }
    }
  } catch (error) {
    console.error("Error reenviando verificación", error);
    return json({ error: "No se pudo reenviar el correo de verificación" }, 500);
  }

  return json({ ok: true }, 200);
}
