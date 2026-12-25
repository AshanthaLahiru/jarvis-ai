import { Provider } from "react-redux";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeStore } from "../../src/app/store.js";
import { tasksActions } from "../../src/features/tasks/tasks-slice.js";
import type { Task } from "../../src/features/tasks/task-types.js";
import { TaskView } from "../../src/features/tasks/TaskView.js";

const task: Task = {
  id: "task-1",
  title: "Prepare launch",
  status: "ACTIVE",
  dueAt: null,
  priorityPosition: 0,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
  completedAt: null
};

describe("TaskView", () => {
  it("renders tasks and dispatches a completion action", () => {
    const store = makeStore();
    store.dispatch(tasksActions.tasksLoaded([task]));
    render(<Provider store={store}><TaskView /></Provider>);

    expect(screen.getByRole("heading", { name: "Prepare launch" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Complete Prepare launch" }));
    expect(store.getState().tasks.request.status).toBe("loading");
  });

  it("shows an empty state and validates a blank title", () => {
    const store = makeStore();
    const dispatch = vi.spyOn(store, "dispatch");
    render(<Provider store={store}><TaskView /></Provider>);
    expect(screen.getByText("Your task list is clear")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a task title.");
    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: tasksActions.createTaskRequested.type }));
  });
});
