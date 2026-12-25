import { Router, type ErrorRequestHandler, type Request, type Response } from "express";
import { TaskService } from "../application/task-service.js";
import { TaskValidationError } from "../domain/task.js";
import { errorBody } from "../observability/errors.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type TaskOperations = Pick<TaskService, "list" | "create" | "update" | "setCompletion" | "delete" | "reorder">;

function objectBody(request: Request): Record<string, unknown> {
  if (typeof request.body !== "object" || request.body === null || Array.isArray(request.body)) {
    throw new TaskValidationError("Request body must be an object");
  }
  return request.body as Record<string, unknown>;
}

function taskId(request: Request, response: Response): string | undefined {
  const id = request.params.taskId;
  if (typeof id !== "string" || !uuidPattern.test(id)) {
    response.status(422).json({ code: "INVALID_TASK_ID", message: "Task ID must be a UUID" });
    return undefined;
  }
  return id;
}

export function createTasksRouter(service: TaskOperations = new TaskService()): Router {
  const router = Router();

  router.get("/", async (_request, response, next) => {
    try {
      response.json(await service.list());
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (request, response, next) => {
    try {
      const body = objectBody(request);
      if (typeof body.title !== "string") {
        throw new TaskValidationError("Title is required");
      }
      if (body.dueAt !== undefined && body.dueAt !== null && typeof body.dueAt !== "string") {
        throw new TaskValidationError("Due time must be a timestamp string or null");
      }
      const task = await service.create({
        title: body.title,
        ...(body.dueAt !== undefined ? { dueAt: body.dueAt as string | null } : {})
      });
      response.status(201).json(task);
    } catch (error) {
      next(error);
    }
  });

  router.put("/order", async (request, response, next) => {
    try {
      const body = objectBody(request);
      if (
        !Array.isArray(body.taskIds) ||
        !body.taskIds.every((id) => typeof id === "string" && uuidPattern.test(id))
      ) {
        throw new TaskValidationError("taskIds must be an array of UUIDs");
      }
      response.json(await service.reorder(body.taskIds));
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:taskId", async (request, response, next) => {
    try {
      const id = taskId(request, response);
      if (!id) return;
      const body = objectBody(request);
      if (Object.hasOwn(body, "title") && typeof body.title !== "string") {
        throw new TaskValidationError("Title must be a string");
      }
      if (Object.hasOwn(body, "dueAt") && body.dueAt !== null && typeof body.dueAt !== "string") {
        throw new TaskValidationError("Due time must be a timestamp string or null");
      }
      response.json(await service.update(id, {
        ...(body.title !== undefined ? { title: body.title as string } : {}),
        ...(Object.hasOwn(body, "dueAt") ? { dueAt: body.dueAt as string | null } : {})
      }));
    } catch (error) {
      next(error);
    }
  });

  router.put("/:taskId/completion", async (request, response, next) => {
    try {
      const id = taskId(request, response);
      if (!id) return;
      const body = objectBody(request);
      if (typeof body.completed !== "boolean") {
        throw new TaskValidationError("completed must be a boolean");
      }
      response.json(await service.setCompletion(id, body.completed));
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:taskId", async (request, response, next) => {
    try {
      const id = taskId(request, response);
      if (!id) return;
      await service.delete(id);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export const taskErrorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const mapped = errorBody(error);
  if (mapped.statusCode >= 500) {
    console.error(JSON.stringify({
      level: "error",
      event: "http.request_failed",
      message: error instanceof Error ? error.message : "Unknown error"
    }));
  }
  response.status(mapped.statusCode).json(mapped.body);
};
