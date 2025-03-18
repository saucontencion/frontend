import { EmailTemplate } from '../../componets/email-template';

import { Resend } from "resend";

const resend = new Resend(process.env.AUTH_RESEND_KEY);

export const sendEmailVerification = async (email: string, token: string) => {
  try {
    const { data, error }= await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>',
      to: [email, "sauconten@gmail.com"],
      subject: "Verify your email",
      react: await EmailTemplate({ firstName: `jhon, el token es: ${token}` }),
    });
    if (error) {
        return Response.json({ error }, { status: 500 });
      }
    return Response.json(data),{
      success: true,
    };
  } catch (error) {
    console.log(error);
    return Response.json({ error }, { status: 500 });
  }
};

/*       html: `
        <p>Click the link below to verify your email</p>
        <a href="${process.env.NEXTAUTH_URL}/api/auth/verify-email?token=${token}">Verify email</a>
      ` */