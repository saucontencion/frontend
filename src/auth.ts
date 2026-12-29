import NextAuth, { CredentialsSignin } from "next-auth";
import Google from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { compare } from "bcryptjs";
import { db } from "./db/index";
import { accounts, users } from "./db/schema";
import { and, eq } from "drizzle-orm";
import { createInternalAuthHeader } from "./app/lib/internal-jwt";

// Adaptador Drizzle
const adapter = DrizzleAdapter(db);

class EmailNotVerifiedError extends CredentialsSignin {
  code = "email_no_verificado";
}

class InvalidCredentialsError extends CredentialsSignin {
  code = "credenciales_invalidas";
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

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

// El identificador que cruza hacia Nest es el sub opaco (user.id de Neon);
// el email viaja solo como dato de contacto para el backend.
async function syncUserWithBackend(
  sub: string,
  name?: string | null,
  email?: string | null
) {
  const internalAuth = createInternalAuthHeader("auth:sync");
  if (!BACKEND_URL || !internalAuth) {
    return false;
  }

  const normalizedEmail = email ? normalizeEmail(email) : undefined;

  try {
    const res = await fetch(`${BACKEND_URL}/auth/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: internalAuth,
      },
      body: JSON.stringify({
        sub,
        name: name ?? undefined,
        email: normalizedEmail,
      }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

// La credencial vive solo en Neon (identidad); Nest no conoce contraseñas.
async function clearPassword(userId: string) {
  try {
    await db
      .update(users)
      .set({ passwordHash: null })
      .where(eq(users.id, userId));
    return true;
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
  session: { strategy: "jwt" },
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

        if (!email || !password) {
          throw new InvalidCredentialsError();
        }

        // Credenciales 100% en Neon: NextAuth valida el hash, Nest no participa.
        const user = await getUserByEmail(email);

        if (!user || !user.passwordHash) {
          throw new InvalidCredentialsError();
        }

        if (!(await compare(password, user.passwordHash))) {
          throw new InvalidCredentialsError();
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
              const cleared = await clearPassword(existing.id);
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
            const cleared = await clearPassword(existing.id);
            if (!cleared) {
              return "/login?error=reclamacion_fallida";
            }
          }
        }

        // signIn corre antes que handleLoginOrRegister: si el usuario ya
        // existe en Neon, `user.id` es el UUID efímero del perfil OAuth,
        // no el id real de Neon. Usamos el id de la fila existente.
        const neonUserId = existing?.id ?? user.id;
        return neonUserId
          ? syncUserWithBackend(
              neonUserId,
              existing?.name ?? user.name,
              existing?.email ?? user.email
            )
          : false;
      }

      const existingByEmail = await getUserByEmail(email);
      if (account.type === "email" && existingByEmail && !existingByEmail.emailVerified) {
        // El magic link demuestra la propiedad del correo: invalida la
        // contraseña de un posible pre-registro antes de verificar.
        const cleared = await clearPassword(existingByEmail.id);
        if (!cleared) {
          return "/login?error=reclamacion_fallida";
        }
      }

      const neonUserId = existingByEmail?.id ?? user.id;
      return neonUserId
        ? syncUserWithBackend(
            neonUserId,
            existingByEmail?.name ?? user.name,
            existingByEmail?.email ?? user.email
          )
        : false;
    },
    async session({ session, token, user }) {
      const sub = token?.sub ?? user?.id;
      if (session.user && sub) {
        session.user.id = sub;
      }
      return session;
    },
    async jwt({ token, account, profile }) {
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
});
