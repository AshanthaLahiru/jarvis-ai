import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { PoolClient } from "pg";
import { pool } from "./database.js";

const migrationPath = fileURLToPath(new URL("./migrations/001_create_tasks.sql", import.meta.url));

export async function migrate(client?: PoolClient): Promise<void> {
  const ownClient = client === undefined;
  const connection = client ?? (await pool.connect());
  try {
    const migration = await readFile(migrationPath, "utf8");
    await connection.query(migration);
  } finally {
    if (ownClient) connection.release();
  }
}
