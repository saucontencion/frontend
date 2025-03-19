import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "./db/index"
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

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
        const user = await getUserByEmail("enoc.alejandro.castrolobo@gmail.com");
        if (user) {
          return user;
        }
        console.log('Autenticación fallida');
        return null;
      },
    }),
  ],
  session: {
    strategy: "jwt", // Cambiado a 'jwt'
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log('TOKEN:',token,'User:', user);
        
        token.user = user;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = token.user as any;
      }
      return session;
    },
  },
});
