import { waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeStore } from "../../src/app/store.js";
import { setTaskGraphQLUrl } from "../../src/features/tasks/tasks-saga.js";
import { tasksActions } from "../../src/features/tasks/tasks-slice.js";

describe("task saga request lifecycle", () => {
  it("loads server-confirmed tasks and settles the request", async () => {
    const response = {
      ok: true,
      json: async () => ({
        data: {
          tasks: [{
            id: "loaded",
            title: "Loaded task",
            status: "ACTIVE",
            dueAt: null,
            priorityPosition: 0,
            createdAt: new Date(0).toISOString(),
            updatedAt: new Date(0).toISOString(),
            completedAt: null
          }]
        }
      })
    } as Response;
    vi.mocked(fetch).mockResolvedValue(response);
    setTaskGraphQLUrl("/graphql");
    const store = makeStore();
    store.dispatch(tasksActions.loadTasksRequested());
    await waitFor(() => expect(store.getState().tasks.request.status).toBe("succeeded"));
    expect(store.getState().tasks.tasks[0]?.title).toBe("Loaded task");
  });

  it("retains last confirmed state and reports a user-readable failure", () => {
    const store = makeStore();
    store.dispatch(tasksActions.tasksLoaded([]));
    store.dispatch(tasksActions.requestFailed("Task service is unavailable"));
    expect(store.getState().tasks.tasks).toEqual([]);
    expect(store.getState().tasks.request.error).toBe("Task service is unavailable");
  });
});
