import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export function requestLogger(request: Request, response: Response, next: NextFunction): void {
  const requestId = randomUUID();
  response.setHeader("x-request-id", requestId);
  const startedAt = Date.now();
  response.on("finish", () => {
    console.info(JSON.stringify({
      level: "info",
      event: "http.request",
      requestId,
      method: request.method,
      path: request.path,
      statusCode: response.statusCode,
      durationMs: Date.now() - startedAt
    }));
  });
  next();
}
