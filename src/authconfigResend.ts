import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { sendEmailVerification } from "./app/lib/email";
import { createEmailVerificationToken } from "./app/lib/verification-token";


// Notice this is only an object, not a full Auth.js instance
export default {
  providers: [
    Credentials({
      authorize: async (credentials) => {
        const email = credentials.email;

        if (typeof email !== "string" || !email) {
          return null;
        }

        // verificación de email
        const token = await createEmailVerificationToken(email);

        // enviar email de verificación
        await sendEmailVerification(email, token);

        return { id: email, email };
      },
    }),
  ],
} satisfies NextAuthConfig;
