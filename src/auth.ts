import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend";
import { encode as defaultEncode } from "next-auth/jwt";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db/index";
import { accounts, users } from "./db/schema";
import { and, eq } from "drizzle-orm";

// Adaptador Drizzle
const adapter = DrizzleAdapter(db);

class UserNotFoundError extends CredentialsSignin {
  code = "usuario_no_existe";
}

class EmailNotVerifiedError extends CredentialsSignin {
  code = "email_no_verificado";
}

class InvalidCredentialsError extends CredentialsSignin {
  code = "credenciales_invalidas";
}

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

// El único identificador que cruza hacia Nest es el sub opaco (user.id de Neon).
async function syncUserWithBackend(sub: string, name?: string | null) {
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
      body: JSON.stringify({ sub, name: name ?? undefined }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function clearBackendPassword(sub: string) {
  if (!BACKEND_URL || !INTERNAL_SYNC_SECRET) {
    return false;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/auth/clear-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": INTERNAL_SYNC_SECRET,
      },
      body: JSON.stringify({ sub }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function getAccountByProvider(
  provider: string,
  providerAccountId: string
) {
  const [account] = await db
    .select({ userId: accounts.userId })
    .from(accounts)
    .where(
      and(
        eq(accounts.provider, provider),
        eq(accounts.providerAccountId, providerAccountId)
      )
    )
    .limit(1);

  return account ?? null;
}

async function linkOAuthAccount(
  userId: string,
  account: {
    type: string;
    provider: string;
    providerAccountId: string;
    refresh_token?: string | null;
    access_token?: string | null;
    expires_at?: number | null;
    token_type?: string | null;
    scope?: string | null;
    id_token?: string | null;
    session_state?: string | null;
  }
) {
  await db
    .insert(accounts)
    .values({
      userId,
      type: account.type as "oauth" | "oidc" | "email" | "webauthn",
      provider: account.provider,
      providerAccountId: account.providerAccountId,
      refresh_token: account.refresh_token ?? null,
      access_token: account.access_token ?? null,
      expires_at: account.expires_at ?? null,
      token_type: account.token_type ?? null,
      scope: account.scope ?? null,
      id_token: account.id_token ?? null,
      session_state: account.session_state ?? null,
    })
    .onConflictDoNothing({
      target: [accounts.provider, accounts.providerAccountId],
    });

  const linked = await getAccountByProvider(
    account.provider,
    account.providerAccountId
  );
  return linked?.userId === userId;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter,
  providers: [
    Resend({ from: "Acme <onboarding@resend.dev>" }),
    Google({}),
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
          throw new InvalidCredentialsError();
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
          throw new InvalidCredentialsError();
        }

        if (!loginRes.ok) {
          throw new InvalidCredentialsError();
        }

        const backendUser = (await loginRes.json().catch(() => null)) as {
          id?: number;
          name?: string;
          email?: string;
        } | null;

        if (!backendUser?.email) {
          throw new InvalidCredentialsError();
        }

        const normalizedEmail = normalizeEmail(backendUser.email);
        // La fila en Neon solo se crea vía /register o adapter (Google/Resend).
        // Credentials no escribe en la base: requiere un usuario ya sincronizado
        // porque la sesión en Neon depende de la FK userId -> user.id.
        const user = await getUserByEmail(normalizedEmail);

        if (!user) {
          throw new UserNotFoundError();
        }

        if (!user.emailVerified) {
          throw new EmailNotVerifiedError();
        }

        return user;
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!account?.provider || account.provider === "credentials") {
        return true;
      }
      const email = user.email ? normalizeEmail(user.email) : "";
      if (!email) {
        return false;
      }

      if (account.provider === "google") {
        const googleProfile = profile as
          | { email_verified?: unknown }
          | undefined;
        const providerAccountId = account.providerAccountId;

        if (
          googleProfile?.email_verified !== true ||
          !providerAccountId
        ) {
          return false;
        }

        const existing = await getUserByEmail(email);
        if (existing) {
          const linkedAccount = await getAccountByProvider(
            "google",
            providerAccountId
          );

          if (linkedAccount && linkedAccount.userId !== existing.id) {
            return "/login?error=cuenta_vinculada";
          }

          if (!linkedAccount) {
            if (!existing.emailVerified) {
              // Google demuestra la propiedad del correo: invalida la
              // contraseña de un posible pre-registro antes de vincular.
              const cleared = await clearBackendPassword(existing.id);
              if (!cleared) {
                return "/login?error=reclamacion_fallida";
              }
            }

            const linked = await linkOAuthAccount(existing.id, {
              type: account.type ?? "oidc",
              provider: "google",
              providerAccountId,
              refresh_token: account.refresh_token ?? null,
              access_token: account.access_token ?? null,
              expires_at: account.expires_at ?? null,
              token_type: account.token_type ?? null,
              scope: account.scope ?? null,
              id_token: account.id_token ?? null,
              session_state:
                typeof account.session_state === "string"
                  ? account.session_state
                  : null,
            });

            if (!linked) {
              return "/login?error=vinculacion_fallida";
            }
          } else if (!existing.emailVerified) {
            // Cuenta legada vinculada a Google sin verificar: invalida
            // cualquier contraseña preexistente antes de verificarla.
            const cleared = await clearBackendPassword(existing.id);
            if (!cleared) {
              return "/login?error=reclamacion_fallida";
            }
          }
        }

        return user.id ? syncUserWithBackend(user.id, user.name) : false;
      }

      if (account.type === "email") {
        const existing = await getUserByEmail(email);
        if (existing && !existing.emailVerified) {
          // El magic link demuestra la propiedad del correo: invalida la
          // contraseña de un posible pre-registro antes de verificar.
          const cleared = await clearBackendPassword(existing.id);
          if (!cleared) {
            return "/login?error=reclamacion_fallida";
          }
        }
      }

      return user.id ? syncUserWithBackend(user.id, user.name) : false;
    },
    async session({ session, token, user }) {
      const sub = token?.sub ?? user?.id;
      if (session.user && sub) {
        session.user.id = sub;
      }
      return session;
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "credentials") {
        token.credentials = true;
      }

      if (account?.provider === "google") {
        const picture =
          typeof profile?.picture === "string" ? profile.picture : null;
        if (picture) {
          token.picture = picture;
        }
      }

      return token;
    },
  },
  events: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && user?.email) {
        const picture =
          typeof profile?.picture === "string" ? profile.picture : null;

        await db
          .update(users)
          .set({
            emailVerified: new Date(),
            ...(picture ? { image: picture } : {}),
          })
          .where(eq(users.email, normalizeEmail(user.email)));
      }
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
