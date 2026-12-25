import { copyFile, mkdir } from "node:fs/promises";
import { URL } from "node:url";

const targetDirectory = new URL("../dist/persistence/migrations/", import.meta.url);
await mkdir(targetDirectory, { recursive: true });
await copyFile(
  new URL("../src/persistence/migrations/001_create_tasks.sql", import.meta.url),
  new URL("001_create_tasks.sql", targetDirectory)
);
