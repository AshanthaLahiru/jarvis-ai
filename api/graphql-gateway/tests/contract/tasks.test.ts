import { readFile } from "node:fs/promises";
import express from "express";
import { parse, print } from "graphql";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { taskTypeDefs } from "../../src/schema/tasks-schema.js";
import { createGraphQLRouter } from "../../src/http/graphql-router.js";
import type { Task } from "../../src/types/task.js";
import type { TasksService } from "../../src/services/tasks-service.js";

const task: Task = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Contract task",
  status: "ACTIVE",
  dueAt: null,
  priorityPosition: 0,
  createdAt: "2026-12-25T12:00:00.000Z",
  updatedAt: "2026-12-25T12:00:00.000Z",
  completedAt: null
};

describe("GraphQL task contract", () => {
  let server: ReturnType<express.Express["listen"]>;
  let url: string;
  beforeEach(async () => {
    const service = {
      list: async () => [task],
      create: async () => task,
      update: async () => task,
      setCompletion: async () => task,
      delete: async () => true,
      reorder: async (taskIds: string[]) => {
        if (taskIds.length !== 1 || taskIds[0] !== task.id) {
          throw new Error("Task order does not match the current active task list");
        }
        return [task];
      }
    } satisfies TasksService;
    const app = express();
    app.use(express.json());
    app.use("/graphql", await createGraphQLRouter(service));
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server failed to start");
    url = `http://127.0.0.1:${address.port}/graphql`;
  });
  afterEach(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  });

  it("serves task list and mutations using the contract schema", async () => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: "query { tasks { id title status dueAt priorityPosition } }"
      })
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { tasks: [{ id: task.id, title: task.title, status: task.status, dueAt: null, priorityPosition: 0 }] }
    });
  });

  it("delegates active-task reordering through the GraphQL contract", async () => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: `mutation { reorderTasks(taskIds: ["${task.id}"]) { id title priorityPosition } }`
      })
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { reorderTasks: [{ id: task.id, title: task.title, priorityPosition: 0 }] }
    });
  });

  it("returns reorder conflicts through the GraphQL error contract", async () => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: `mutation { reorderTasks(taskIds: ["${task.id}", "${task.id}"]) { id } }`
      })
    });
    const result = await response.json() as { errors?: Array<{ message: string }> };
    expect(response.status).toBe(200);
    expect(result.errors?.[0]?.message).toContain("Task order does not match");
  });

  it("keeps the generated schema aligned with the checked-in SDL contract", async () => {
    const contract = await readFile(
      new URL("../../../../specs/001-task-list/contracts/graphql-schema.graphql", import.meta.url),
      "utf8"
    );
    expect(print(parse(taskTypeDefs))).toBe(print(parse(contract)));
  });
});
