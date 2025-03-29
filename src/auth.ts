import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend";
import { encode as defaultEncode } from "next-auth/jwt";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "./db/index";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";
import { uuid } from "drizzle-orm/gel-core";
import { AdapterUser } from "next-auth/adapters";

// Adaptador Drizzle
const adapter = DrizzleAdapter(db);

async function getUserByEmail(email: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  return result[0] || null;  // Retorna el usuario o null si no lo encuentra
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [
    Resend({ from: "Acme <onboarding@resend.dev>" }),
    Google,
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "email", type: "email", placeholder: "test@test.com" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        console.log(credentials);
        
        /* agregar el uso de credentials. email, un console.log(ver quue trae credentials), asignarlo a get userbyemail o usar la sesion de crear el usuario createUser de db*/
        let user = await getUserByEmail(`${credentials.email}`);
        if (user) {
          return user;
        }
        console.log('Autenticación fallida');
        if (adapter && adapter.createUser) {
          const createUser = await adapter.createUser({
              email: credentials.email as string,
              id: credentials.email as string,
          } as AdapterUser);
        } else {
            // Maneja el caso en que adapter o adapter.createUser no están definidos
            console.error('El adapter o createUser no está definido');
        }
        user = await getUserByEmail(`${credentials.email}`);

        return user
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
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
        const sessionToken = `${uuid()}`;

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
