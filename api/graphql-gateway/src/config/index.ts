import "dotenv/config";

function positiveInteger(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

function requiredUrl(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required configuration: ${name}`);
  try {
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    throw new Error(`${name} must be a valid URL`);
  }
}

export const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: positiveInteger("PORT", 4000),
  taskServiceUrl: requiredUrl("TASK_SERVICE_URL"),
  requestTimeoutMs: positiveInteger("REQUEST_TIMEOUT_MS", 5000),
  guiOrigins: (process.env.GUI_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
});
