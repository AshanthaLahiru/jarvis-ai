import cors from "cors";
import express from "express";
import { config } from "../config/index.js";
import { registerHealthRoute } from "./health-router.js";
import { createGraphQLRouter } from "./graphql-router.js";
import { requestLogger } from "../observability/request-logger.js";
import { TasksService } from "../services/tasks-service.js";

export async function createApp(service = new TasksService()): Promise<express.Express> {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: config.guiOrigins }));
  app.use(express.json({ limit: "32kb" }));
  app.use(requestLogger);
  registerHealthRoute(app);
  app.use("/graphql", await createGraphQLRouter(service));
  return app;
}
