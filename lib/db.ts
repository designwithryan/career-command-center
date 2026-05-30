import { PrismaClient } from "./generated/prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import path from "path"

function createClient() {
  const dbUrl = process.env.DATABASE_URL?.replace("file:", "") ?? "./prisma/dev.db"
  const resolvedUrl = dbUrl.startsWith("/") ? dbUrl : path.resolve(process.cwd(), dbUrl)
  const adapter = new PrismaBetterSqlite3({ url: resolvedUrl })
  return new PrismaClient({ adapter })
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const db = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
