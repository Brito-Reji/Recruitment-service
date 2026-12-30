import { createApp } from "../app.ts";
import { createDatabase } from "../infrastructure/database/database.ts";

export function createContainer(databaseUrl: string) {
  const db = createDatabase(databaseUrl);
  return { db, app: createApp() };
}
