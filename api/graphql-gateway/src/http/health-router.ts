import type { Express } from "express";

export function registerHealthRoute(app: Express): void {
  app.get("/health/ready", (_request, response) => {
    response.json({ status: "ready" });
  });
}
