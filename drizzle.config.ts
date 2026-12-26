import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'postgresql',
  tablesFilter: ["user", "account", "session", "verificationToken", "authenticator"],
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
