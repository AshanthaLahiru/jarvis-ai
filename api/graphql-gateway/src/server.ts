import { config } from "./config/index.js";
import { createApp } from "./http/app.js";

const app = await createApp();
const server = app.listen(config.port, () => {
  console.info(JSON.stringify({ level: "info", event: "graphql_gateway.started", port: config.port }));
});
server.requestTimeout = config.requestTimeoutMs;

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => server.close());
}
