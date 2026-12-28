import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { verificationTokens } from "@/db/schema";

export const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora
export const RESEND_COOLDOWN_MS = 60 * 1000; // 1 minuto entre reenvíos

export function hashVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hasRecentVerificationToken(identifier: string) {
  const threshold = new Date(Date.now() + TOKEN_TTL_MS - RESEND_COOLDOWN_MS);
  const [recent] = await db
    .select({ identifier: verificationTokens.identifier })
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.identifier, identifier),
        gt(verificationTokens.expires, threshold)
      )
    )
    .limit(1);

  return Boolean(recent);
}

export async function createEmailVerificationToken(identifier: string) {
  const token = randomBytes(32).toString("hex");
  await db
    .delete(verificationTokens)
    .where(eq(verificationTokens.identifier, identifier));
  await db.insert(verificationTokens).values({
    identifier,
    token: hashVerificationToken(token),
    expires: new Date(Date.now() + TOKEN_TTL_MS),
  });
  return token;
}
