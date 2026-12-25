import "dotenv/config";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required configuration: ${name}`);
  }
  return value;
}

function positiveInteger(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

function origins(): string[] {
  return (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const config = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: positiveInteger("PORT", 4001),
  databaseUrl: required("DATABASE_URL"),
  databasePoolMax: positiveInteger("DATABASE_POOL_MAX", 10),
  requestTimeoutMs: positiveInteger("REQUEST_TIMEOUT_MS", 5000),
  corsOrigins: origins()
});
