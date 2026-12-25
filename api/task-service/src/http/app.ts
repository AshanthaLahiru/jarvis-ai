import cors from "cors";
import express from "express";
import { config } from "../config/index.js";
import { taskErrorHandler, createTasksRouter } from "./tasks-router.js";
import { registerHealthRoute } from "./health-router.js";
import { requestLogger } from "../observability/request-logger.js";
import { TaskService } from "../application/task-service.js";

export function createTaskServiceApp(service = new TaskService()): express.Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: config.corsOrigins.length ? config.corsOrigins : false }));
  app.use(express.json({ limit: "32kb" }));
  app.use(requestLogger);
  registerHealthRoute(app);
  app.use("/api/v1/tasks", createTasksRouter(service));
  app.use(taskErrorHandler);
  return app;
}
