import express from "express";
import { afterEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/http/app.js";
import { TasksService } from "../../src/services/tasks-service.js";
import { TaskServiceClient } from "../../src/services/task-service-client.js";

describe("GraphQL-to-REST boundary", () => {
  let restServer: ReturnType<express.Express["listen"]> | undefined;
  let gatewayServer: ReturnType<express.Express["listen"]> | undefined;

  afterEach(async () => {
    for (const server of [gatewayServer, restServer]) {
      if (server?.listening) {
        await new Promise<void>((resolve, reject) =>
          server.close((error) => (error ? reject(error) : resolve()))
        );
      }
    }
  });

  it("delegates a task query through the configured REST contract", async () => {
    let failList = false;
    const rest = express();
    rest.get("/api/v1/tasks", (_request, response) => {
      if (failList) {
        response.status(503).json({ code: "SERVICE_UNAVAILABLE", message: "Task service is unavailable" });
        return;
      }
      response.json([{
        id: "00000000-0000-4000-8000-000000000001",
        title: "Boundary task",
        status: "ACTIVE",
        dueAt: null,
        priorityPosition: 0,
        createdAt: "2026-12-25T12:00:00.000Z",
        updatedAt: "2026-12-25T12:00:00.000Z",
        completedAt: null
      }]);
    });
    restServer = rest.listen(0);
    await new Promise<void>((resolve) => restServer!.once("listening", resolve));
    const address = restServer.address();
    if (!address || typeof address === "string") throw new Error("REST test server failed to start");
    const service = new TasksService(new TaskServiceClient(`http://127.0.0.1:${address.port}`));
    const gateway = await createApp(service);
    gatewayServer = gateway.listen(0);
    await new Promise<void>((resolve) => gatewayServer!.once("listening", resolve));
    const gatewayAddress = gatewayServer.address();
    if (!gatewayAddress || typeof gatewayAddress === "string") throw new Error("Gateway failed to start");

    const response = await fetch(`http://127.0.0.1:${gatewayAddress.port}/graphql`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "{ tasks { title status } }" })
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { tasks: [{ title: "Boundary task", status: "ACTIVE" }] } });

    failList = true;
    const unavailable = await fetch(`http://127.0.0.1:${gatewayAddress.port}/graphql`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "{ tasks { title } }" })
    });
    expect(unavailable.status).toBe(200);
    expect(await unavailable.json()).toMatchObject({
      errors: [{ message: "Task service is unavailable" }]
    });
  });
});
