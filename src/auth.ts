import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "./db/index"

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "email", type: "email", placeholder: "test@test.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/login`,
          {
            method: "POST",
            body: JSON.stringify({
              email: credentials?.email,
              password: credentials?.password,
            }),
            headers: { "Content-Type": "application/json" },
          }
        );
        const user = await res.json();

        if (user.error) {
          console.log('Error en la autenticación de credenciales');
          console.log(user);
          throw new Error(user.error);
        }
        console.log('Autenticación de credenciales exitosa, el usuario es:');
        console.log(user);

        return user;
      },
    }),
    Google,
  ],
  callbacks: {
    async jwt({ token, user }) {
      console.log('Callback JWT, el token es:');
      console.log(token);
      if (user) {
        token.id = user.id;
        token.email = user.email;
      }
      console.log('Token después de la actualización:');
      console.log(token);
      return {...token,...user};
    },
    async session({ session, token }) {
      console.log('Callback de sesión, el token es:');
      console.log(token);
      session.user = token as any;
      console.log('Sesión después de la actualización:');
      console.log(session);
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
})