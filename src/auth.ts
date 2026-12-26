import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend";
import { encode as defaultEncode } from "next-auth/jwt";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db/index";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

// Adaptador Drizzle
const adapter = DrizzleAdapter(db);

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
const INTERNAL_SYNC_SECRET = process.env.INTERNAL_SYNC_SECRET;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function getUserByEmail(email: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  return result[0] || null;
}

async function syncUserWithBackend(email: string, name?: string | null) {
  if (!BACKEND_URL || !INTERNAL_SYNC_SECRET) {
    return false;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/auth/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": INTERNAL_SYNC_SECRET,
      },
      body: JSON.stringify({ email, name: name ?? undefined }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [
    Resend({ from: "Acme <onboarding@resend.dev>" }),
    Google({
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "email", type: "email", placeholder: "test@test.com" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email =
          typeof credentials?.email === "string"
            ? normalizeEmail(credentials.email)
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password || !BACKEND_URL) {
          return null;
        }

        let loginRes: Response;
        try {
          loginRes = await fetch(`${BACKEND_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            cache: "no-store",
          });
        } catch {
          return null;
        }

        if (!loginRes.ok) {
          return null;
        }

        const backendUser = (await loginRes.json().catch(() => null)) as {
          id?: number;
          name?: string;
          email?: string;
        } | null;

        if (!backendUser?.email) {
          return null;
        }

        const normalizedEmail = normalizeEmail(backendUser.email);
        let user = await getUserByEmail(normalizedEmail);

        if (!user) {
          const [created] = await db
            .insert(users)
            .values({
              id: crypto.randomUUID(),
              email: normalizedEmail,
              name: backendUser.name ?? normalizedEmail.split("@")[0],
            })
            .onConflictDoNothing()
            .returning();
          user = created ?? (await getUserByEmail(normalizedEmail));
        } else if (!user.name && backendUser.name) {
          const [updated] = await db
            .update(users)
            .set({ name: backendUser.name })
            .where(eq(users.id, user.id))
            .returning();
          user = updated ?? user;
        }

        return user ?? null;
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const email = user.email ? normalizeEmail(user.email) : "";
        if (!email) {
          return false;
        }
        return syncUserWithBackend(email, user.name);
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "credentials") {
        token.credentials = true;
      }
      return token;
    },
  },
  jwt: {
    encode: async function (params) {
      if (params.token?.credentials) {
        const sessionToken = crypto.randomUUID();

        if (!params.token.sub) {
          throw new Error("No user ID found in token");
        }

        const createdSession = await adapter?.createSession?.({
          sessionToken: sessionToken,
          userId: params.token.sub,
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 día
        });

        if (!createdSession) {
          throw new Error("Failed to create session");
        }

        return sessionToken;
      }
      return defaultEncode(params);
    },
  },
});
