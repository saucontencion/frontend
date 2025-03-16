import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google,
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
              console.log('llegamos')
              console.log(user)
              throw user;}
              console.log('no hubo error, el user es:');
              console.log(user)
            
            return user;
          },
        }),
      ],
      callbacks: {
        async jwt({ token, user }) {
          console.log('en callback,el token es: ');
          console.log(token);
          console.log('en user, el user es:');
          console.log(user);
          return { ...token, ...user };
        },
        async session({ session, token }) {
          session.user = token as any;
          return session;
        },
      },
      pages: {
        signIn: "/login",
      },
})