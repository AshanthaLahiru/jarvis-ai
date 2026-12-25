import { useState, type DragEvent } from "react";
import type { Task } from "./task-types.js";
import { TaskCard } from "./TaskCard.js";

interface TaskListProps {
  tasks: Task[];
  busy: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onReorder: (taskIds: string[]) => void;
}

export function TaskList({ tasks, busy, onToggleComplete, onEdit, onDelete, onReorder }: TaskListProps) {
  const active = tasks.filter((task) => task.status === "ACTIVE");
  const completed = tasks.filter((task) => task.status === "COMPLETED");
  const [draggedId, setDraggedId] = useState<string | null>(null);

  function dropBefore(event: DragEvent<HTMLElement>, targetId: string) {
    event.preventDefault();
    if (!draggedId || draggedId === targetId) return;
    const ordered = active.map((task) => task.id);
    const from = ordered.indexOf(draggedId);
    const to = ordered.indexOf(targetId);
    if (from < 0 || to < 0) return;
    ordered.splice(from, 1);
    ordered.splice(to, 0, draggedId);
    onReorder(ordered);
    setDraggedId(null);
  }

  function move(index: number, offset: number) {
    const ordered = active.map((task) => task.id);
    const target = index + offset;
    if (target < 0 || target >= ordered.length) return;
    [ordered[index], ordered[target]] = [ordered[target]!, ordered[index]!];
    onReorder(ordered);
  }

  function renderTask(task: Task, index: number, isActive: boolean) {
    const dragProps = isActive ? {
      draggable: true as const,
      onDragStart: (event: DragEvent<HTMLElement>) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        setDraggedId(task.id);
      },
      onDragOver: (event: DragEvent<HTMLElement>) => event.preventDefault(),
      onDrop: (event: DragEvent<HTMLElement>) => dropBefore(event, task.id),
      onDragEnd: () => setDraggedId(null)
    } : undefined;
    return (
      <TaskCard
        busy={busy}
        canMoveDown={isActive && index < active.length - 1}
        canMoveUp={isActive && index > 0}
        {...(dragProps ? { dragProps } : {})}
        key={task.id}
        onDelete={() => onDelete(task)}
        onEdit={() => onEdit(task)}
        onMoveDown={() => move(index, 1)}
        onMoveUp={() => move(index, -1)}
        onToggleComplete={() => onToggleComplete(task)}
        task={task}
      />
    );
  }

  if (!tasks.length) {
    return (
      <div className="empty-state">
        <span aria-hidden="true" className="empty-orbit">✦</span>
        <h3>Your task list is clear</h3>
        <p>Add a task above and Jarvis will help you keep it in view.</p>
      </div>
    );
  }

  return (
    <div className="task-lists">
      <section aria-label="Active tasks">
        {active.map((task, index) => renderTask(task, index, true))}
      </section>
      {completed.length > 0 && (
        <section aria-label="Completed tasks" className="completed-section">
          <h2>Completed <span>{completed.length}</span></h2>
          {completed.map((task, index) => renderTask(task, index, false))}
        </section>
      )}
    </div>
  );
}
