import { migrate } from "./migration-runner.js";
import { pool } from "./database.js";

try {
  await migrate();
  console.info(JSON.stringify({ level: "info", event: "database.migration_succeeded" }));
} catch (error) {
  console.error(JSON.stringify({
    level: "error",
    event: "database.migration_failed",
    message: error instanceof Error ? error.message : "Unknown migration error"
  }));
  process.exitCode = 1;
} finally {
  await pool.end();
}
