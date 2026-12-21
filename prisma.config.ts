// Prisma 6 config (same as 'prisma init' makes, plus the seed command).
// Prisma reads .env through dotenv/config here, not by itself.
// Seed: write prisma/seed.ts, then run  npx prisma db seed
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx scripts/seed.ts",
  },
  engine: "classic",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
