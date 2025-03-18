import { nanoid } from "nanoid";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { sendEmailVerification } from "./app/lib/email";


// Notice this is only an object, not a full Auth.js instance
export default {
  providers: [
    Credentials({
      authorize: async (credentials) => {
        const {email} = credentials;
        const user = email

        // verificación de email
     
         
          // si existe un token, lo eliminamos
          const token = nanoid();

          // enviar email de verificación
          await sendEmailVerification(user, token);

         

        return user;
      },
    }),
  ],
} satisfies NextAuthConfig;
