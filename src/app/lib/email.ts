import { EmailTemplate } from '../../componets/email-template';
import { Resend } from "resend";

const resend = new Resend(process.env.AUTH_RESEND_KEY);

export const sendEmailVerification = async (email: string, token: string) => {
  try {
    const baseUrl =
      process.env.NEXTAUTH_URL ?? process.env.AUTH_URL ?? "http://localhost:3000";
    const verificationUrl = `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(token)}`;

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Acme <onboarding@resend.dev>",
      to: [email],
      subject: "Verify your email",
      react: await EmailTemplate({ verificationUrl }),
    });
    if (error) {
      return Response.json({ error }, { status: 500 });
    }
    return Response.json({ success: true, data });
  } catch (error) {
    console.log(error);
    return Response.json({ error }, { status: 500 });
  }
};
