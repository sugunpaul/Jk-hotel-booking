import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "./prisma-client";

// One client per server process. In development, Next.js re-evaluates modules on every
// edit, so the instance is parked on globalThis to avoid opening a new connection each time.
const globalForPrisma = globalThis as unknown as { jkPrisma?: PrismaClient };

export function getPrisma() {
  globalForPrisma.jkPrisma ??= createPrismaClient();
  return globalForPrisma.jkPrisma;
}
