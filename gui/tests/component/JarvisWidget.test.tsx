import { Provider } from "react-redux";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeStore } from "../../src/app/store.js";
import { tasksActions } from "../../src/features/tasks/tasks-slice.js";
import type { Task } from "../../src/features/tasks/task-types.js";
import { JarvisWidget } from "../../src/features/jarvis/JarvisWidget.js";

describe("JarvisWidget", () => {
  it("toggles expanded state and shows idle task count and overdue cue", () => {
    const store = makeStore();
    const overdue: Task = {
      id: "overdue",
      title: "Overdue task",
      status: "ACTIVE",
      dueAt: new Date(Date.now() - 60_000).toISOString(),
      priorityPosition: 0,
      createdAt: new Date(0).toISOString(),
      updatedAt: new Date(0).toISOString(),
      completedAt: null
    };
    store.dispatch(tasksActions.tasksLoaded([overdue]));
    render(<Provider store={store}><JarvisWidget /></Provider>);
    expect(screen.getByText("1 active")).toBeInTheDocument();
    expect(screen.getByText("Overdue")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Toggle task controls" }));
    expect(store.getState().jarvis.viewMode).toBe("EXPANDED");
    expect(screen.getByRole("button", { name: "Toggle task controls" })).toHaveAttribute("aria-expanded", "true");
  });
});
