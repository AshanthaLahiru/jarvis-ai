import type { Express } from "express";
import { pool } from "../persistence/database.js";

export function registerHealthRoute(app: Express): void {
  app.get("/health/ready", async (_request, response) => {
    try {
      await pool.query("SELECT 1");
      response.json({ status: "ready" });
    } catch (error) {
      console.error(JSON.stringify({
        level: "error",
        event: "health.database_unavailable",
        message: error instanceof Error ? error.message : "Unknown database error"
      }));
      response.status(503).json({ status: "unavailable" });
    }
  });
}
