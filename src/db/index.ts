// SOLO Neon/PostgreSQL para Auth.js/NextAuth.
// La base de negocio está en NestJS/SQLite; no mezclar. Ver docs/BASES-DE-DATOS.md.
import { drizzle } from 'drizzle-orm/neon-http';
if (!process.env.DATABASE_URL){
    throw new Error("no hay db url en env")
}
export const db = drizzle(process.env.DATABASE_URL||"");
