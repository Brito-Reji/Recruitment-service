import { expect, test } from "vitest";
import { createContainer } from "../src/composition/container.ts";

test("composition creates the app and a lazy PostgreSQL pool", async () => {
  const databaseUrl = "postgresql://localhost/recruitment_test";
  const { app, db } = createContainer(databaseUrl);
  try {
    expect(app.disabled("x-powered-by")).toBe(true);
    expect(db.$client.options.connectionString).toBe(databaseUrl);
    expect(db.$client.totalCount).toBe(0);
  } finally {
    await db.$client.end();
  }
});
