import { PrismaClient } from "@prisma/client";

/**
 * Next.js dev mode hot-reloads modules; without a global cache we would leak
 * a new PrismaClient (and a new SQLite connection) on every reload.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
