import "server-only"

import { drizzle } from "drizzle-orm/node-postgres"
import * as schema from "./schema"

function createDatabase() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error("DATABASE_URL is required for Neon queries")

  return drizzle({
    connection: { connectionString, max: 5, connectionTimeoutMillis: 15000 },
    schema,
  })
}

const cache = globalThis as typeof globalThis & {
  aiWorkerDb?: ReturnType<typeof createDatabase>
}

export function getDb() {
  return (cache.aiWorkerDb ??= createDatabase())
}
