import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

function createDb(connectionString: string, existingClient?: postgres.Sql) {
  const client =
    existingClient ?? postgres(connectionString, { prepare: false });

  return {
    client,
    db: drizzle(client, { schema }),
  };
}

// Global client for serverless environment to prevent Too Many Clients
const globalForDb = globalThis as unknown as {
  postgresClient: postgres.Sql | undefined;
  drizzleClient: ReturnType<typeof createDb>["db"] | undefined;
};

function getDatabaseConnectionString() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  return connectionString;
}

export function getDb() {
  if (globalForDb.drizzleClient) {
    return globalForDb.drizzleClient;
  }

  const connectionString = getDatabaseConnectionString();
  const { client, db } = createDb(connectionString, globalForDb.postgresClient);

  if (process.env.NODE_ENV !== "production") {
    globalForDb.postgresClient = client;
  }

  if (process.env.NODE_ENV !== "production") {
    globalForDb.drizzleClient = db;
  }

  return db;
}
