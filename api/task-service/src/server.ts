import { config } from "./config/index.js";
import { createTaskServiceApp } from "./http/app.js";
import { pool } from "./persistence/database.js";

const app = createTaskServiceApp();
const server = app.listen(config.port, () => {
  console.info(JSON.stringify({ level: "info", event: "task_service.started", port: config.port }));
});
server.requestTimeout = config.requestTimeoutMs;
server.on("close", () => void pool.end());

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => server.close());
}
