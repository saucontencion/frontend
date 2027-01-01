import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

// Comprueba que la identidad siga existiendo en Neon. Las sesiones son JWT,
// así que esta verificación invalida el acceso tras un borrado de cuenta.
export async function userExists(sub: string): Promise<boolean> {
  try {
    const [row] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, sub))
      .limit(1);
    return Boolean(row);
  } catch {
    // Fail closed: si Neon no responde no se emiten tokens ni se permite acceso.
    return false;
  }
}
