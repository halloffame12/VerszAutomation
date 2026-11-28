import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Next.js loads .env.local automatically; drizzle-kit does not.
config({ path: [".env.local", ".env"], quiet: true });

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!url && process.argv[1]?.includes("drizzle-kit")) {
  // Only warn: `drizzle-kit generate` works offline against the schema.
  console.warn(
    "[drizzle] DATABASE_URL is not set. Schema generation works, but push/migrate/studio require a database.",
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema/index.ts",
  out: "./drizzle",
  casing: "snake_case",
  dbCredentials: {
    url: url ?? "postgresql://versz:versz@localhost:5432/versz",
  },
  strict: true,
  verbose: true,
});
