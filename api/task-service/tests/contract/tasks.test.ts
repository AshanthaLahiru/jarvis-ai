import express from "express";
import { readFile } from "node:fs/promises";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTasksRouter, taskErrorHandler } from "../../src/http/tasks-router.js";
import { TaskService } from "../../src/application/task-service.js";
import { TaskOrderConflictError, type Task, type CreateTaskInput } from "../../src/domain/task.js";
import type { TaskRepository } from "../../src/persistence/task-repository.js";

const task: Task = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Write tests",
  status: "ACTIVE",
  dueAt: null,
  priorityPosition: 0,
  createdAt: "2026-12-25T12:00:00.000Z",
  updatedAt: "2026-12-25T12:00:00.000Z",
  completedAt: null
};

describe("REST task contract", () => {
  let server: ReturnType<express.Express["listen"]>;
  let baseUrl: string;

  beforeEach(async () => {
    const repository = {
      list: async () => [task],
      create: async (input: CreateTaskInput) => ({ ...task, title: input.title, dueAt: input.dueAt ?? null }),
      update: async (_id: string, input: { title?: string; dueAt?: string | null }) => ({
        ...task,
        title: input.title ?? task.title,
        dueAt: input.dueAt === undefined ? task.dueAt : input.dueAt
      }),
      setCompletion: async () => task,
      delete: async () => true,
      reorder: async (taskIds: string[]) => {
        if (taskIds.length !== 1 || taskIds[0] !== task.id) throw new TaskOrderConflictError();
        return [task];
      }
    } satisfies TaskRepository;
    const service = new TaskService(repository);
    const app = express();
    app.use(express.json());
    app.use("/api/v1/tasks", createTasksRouter(service));
    app.use(taskErrorHandler);
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server failed to start");
    baseUrl = `http://127.0.0.1:${address.port}/api/v1/tasks`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  });

  it("returns tasks in the list response and creates with 201", async () => {
    const listed = await fetch(baseUrl);
    expect(listed.status).toBe(200);
    expect(await listed.json()).toEqual([task]);

    const created = await fetch(baseUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Write tests" })
    });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual(task);
  });

  it("rejects an empty title and invalid timestamp with 422", async () => {
    for (const body of [{ title: "  " }, { title: "Task", dueAt: "tomorrow" }]) {
      const response = await fetch(baseUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      });
      expect(response.status).toBe(422);
      expect(await response.json()).toHaveProperty("code");
    }
  });

  it("normalizes offset due times and supports clearing them", async () => {
    const created = await fetch(baseUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Scheduled", dueAt: "2026-12-26T09:30:00-06:00" })
    });
    expect(created.status).toBe(201);
    expect(await created.json()).toMatchObject({ dueAt: "2026-12-26T15:30:00.000Z" });

    const cleared = await fetch(`${baseUrl}/${task.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ dueAt: null })
    });
    expect(cleared.status).toBe(200);
    expect(await cleared.json()).toMatchObject({ status: "ACTIVE", dueAt: null });
  });

  it("accepts complete reorder payloads and rejects malformed IDs", async () => {
    const reordered = await fetch(`${baseUrl}/order`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ taskIds: [task.id] })
    });
    expect(reordered.status).toBe(200);
    expect(await reordered.json()).toEqual([task]);

    const invalid = await fetch(`${baseUrl}/order`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ taskIds: ["not-a-uuid"] })
    });
    expect(invalid.status).toBe(422);
  });

  it.each([
    ["duplicate", [task.id, task.id]],
    ["missing", []],
    ["non-active", ["00000000-0000-4000-8000-000000000002"]],
    ["stale", ["00000000-0000-4000-8000-000000000003"]]
  ])("maps %s order conflicts to 409", async (_caseName, taskIds) => {
    const response = await fetch(`${baseUrl}/order`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ taskIds })
    });
    expect(response.status).toBe(409);
    expect(await response.json()).toHaveProperty("code", "TASK_ORDER_CONFLICT");
  });

  it("documents the implemented endpoint names and status codes in OpenAPI", async () => {
    const contract = await readFile(
      new URL("../../../../specs/001-task-list/contracts/task-service.openapi.yaml", import.meta.url),
      "utf8"
    );
    expect(contract).toContain("operationId: listTasks");
    expect(contract).toContain("operationId: createTask");
    expect(contract).toContain('"201"');
    expect(contract).toContain("operationId: reorderTasks");
  });
});
