import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      user?: string | unknown;
      email: string;
      token: string;
      image: string;
    };
  }
}