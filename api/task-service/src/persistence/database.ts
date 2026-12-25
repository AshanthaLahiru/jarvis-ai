import pg from "pg";
import { config } from "../config/index.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.databaseUrl,
  max: config.databasePoolMax,
  connectionTimeoutMillis: config.requestTimeoutMs,
  idleTimeoutMillis: 30_000
});

pool.on("error", (error: Error) => {
  console.error(JSON.stringify({
    level: "error",
    event: "postgres.idle_client_error",
    message: error.message
  }));
});
