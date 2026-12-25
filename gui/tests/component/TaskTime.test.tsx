import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TaskCard } from "../../src/features/tasks/TaskCard.js";
import type { Task } from "../../src/features/tasks/task-types.js";

const baseTask: Task = {
  id: "time-task",
  title: "Review design",
  status: "ACTIVE",
  dueAt: new Date(Date.now() + 120_000).toISOString(),
  priorityPosition: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  completedAt: null
};

describe("TaskCard due-time states", () => {
  it("shows a future countdown and distinguishes an unscheduled task", () => {
    render(<TaskCard task={baseTask} busy={false} onToggleComplete={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText(/In 2m/)).toBeInTheDocument();
    const unscheduled = { ...baseTask, id: "unscheduled", dueAt: null };
    render(<TaskCard task={unscheduled} busy={false} onToggleComplete={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText("No due time set")).toBeInTheDocument();
  });

  it("shows overdue time for active tasks but not completed tasks", () => {
    const overdue = { ...baseTask, dueAt: new Date(Date.now() - 120_000).toISOString() };
    const { rerender } = render(<TaskCard task={overdue} busy={false} onToggleComplete={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText(/Overdue by 2m/)).toBeInTheDocument();
    rerender(<TaskCard task={{ ...overdue, status: "COMPLETED", priorityPosition: null }} busy={false} onToggleComplete={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByText(/Overdue by/)).not.toBeInTheDocument();
  });

  it("refreshes the remaining time and changes to overdue after the due instant", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const dueAt = new Date("2026-01-01T00:01:00.000Z").toISOString();
    const { unmount } = render(
      <TaskCard
        task={{ ...baseTask, dueAt }}
        busy={false}
        onToggleComplete={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText(/In 1m/)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText(/Overdue by 0m/)).toBeInTheDocument();

    unmount();
    vi.useRealTimers();
  });
});
