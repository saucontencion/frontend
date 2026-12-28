import { createHash, randomBytes } from "node:crypto";
import { db } from "@/db";
import { verificationTokens } from "@/db/schema";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

export function hashVerificationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createEmailVerificationToken(identifier: string) {
  const token = randomBytes(32).toString("hex");
  await db.insert(verificationTokens).values({
    identifier,
    token: hashVerificationToken(token),
    expires: new Date(Date.now() + TOKEN_TTL_MS),
  });
  return token;
}
