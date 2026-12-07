import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * Builds a Prisma client on the SQLite driver adapter. A relative `file:` URL is resolved
 * from the project folder (where `npm run dev` and the Prisma CLI run), so the app and the
 * CLI always open the same database file.
 */
export function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env and run `npm run db:migrate`.");

  const filePath = url.replace(/^file:/, "");
  // The path comes from env at runtime, so the bundler must not try to trace it.
  const absolute = path.isAbsolute(filePath) ? filePath : path.resolve(/*turbopackIgnore: true*/ process.cwd(), filePath);
  const adapter = new PrismaBetterSqlite3({ url: `file:${absolute}` });
  return new PrismaClient({ adapter });
}
