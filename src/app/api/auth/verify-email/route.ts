import { NextRequest, NextResponse } from "next/server";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { hashVerificationToken } from "@/app/lib/verification-token";
import { getGravatarUrl } from "@/app/lib/avatar";

export async function GET(req: NextRequest) {
  const loginUrl = new URL("/login", req.url);
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    loginUrl.searchParams.set("error", "token_invalido");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const tokenHash = hashVerificationToken(token);
    const [record] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, tokenHash),
          gt(verificationTokens.expires, new Date())
        )
      )
      .limit(1);

    if (!record) {
      loginUrl.searchParams.set("error", "token_invalido");
      return NextResponse.redirect(loginUrl);
    }

    await db
      .update(users)
      .set({
        emailVerified: new Date(),
        image: sql`COALESCE(${users.image}, ${getGravatarUrl(record.identifier)})`,
      })
      .where(eq(users.email, record.identifier));

    await db
      .delete(verificationTokens)
      .where(
        and(
          eq(verificationTokens.identifier, record.identifier),
          eq(verificationTokens.token, tokenHash)
        )
      );

    loginUrl.searchParams.set("verified", "1");
    return NextResponse.redirect(loginUrl);
  } catch (error) {
    console.error("Error verificando correo", error);
    loginUrl.searchParams.set("error", "verificacion_fallida");
    return NextResponse.redirect(loginUrl);
  }
}
