import { drizzle } from 'drizzle-orm/neon-http';
if (!process.env.DATABASE_URL){
    throw new Error("no hay db url en env")
}
export const db = drizzle(process.env.DATABASE_URL||"");
