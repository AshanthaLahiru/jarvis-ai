import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TaskList } from "../../src/features/tasks/TaskList.js";
import type { Task } from "../../src/features/tasks/task-types.js";

const tasks: Task[] = ["First", "Second", "Third"].map((title, index) => ({
  id: `task-${index + 1}`,
  title,
  status: "ACTIVE",
  dueAt: null,
  priorityPosition: index,
  createdAt: new Date(index).toISOString(),
  updatedAt: new Date(index).toISOString(),
  completedAt: null
}));

describe("task priority controls", () => {
  it("moves a task with touch-accessible controls", () => {
    const onReorder = vi.fn();
    render(<TaskList tasks={tasks} busy={false} onEdit={vi.fn()} onDelete={vi.fn()} onToggleComplete={vi.fn()} onReorder={onReorder} />);
    fireEvent.click(screen.getByRole("button", { name: "Move Third up" }));
    expect(onReorder).toHaveBeenCalledWith(["task-1", "task-3", "task-2"]);
  });

  it("moves a dragged task before the drop target", () => {
    const onReorder = vi.fn();
    render(<TaskList tasks={tasks} busy={false} onEdit={vi.fn()} onDelete={vi.fn()} onToggleComplete={vi.fn()} onReorder={onReorder} />);
    const third = screen.getByRole("article", { name: "Third" });
    const first = screen.getByRole("article", { name: "First" });
    const start = new Event("dragstart", { bubbles: true });
    Object.defineProperty(start, "dataTransfer", { value: { effectAllowed: "", setData: vi.fn() } });
    fireEvent(third, start);
    fireEvent.drop(first);
    expect(onReorder).toHaveBeenCalledWith(["task-3", "task-1", "task-2"]);
  });
});
