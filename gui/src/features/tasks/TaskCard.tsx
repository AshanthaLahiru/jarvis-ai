import { useEffect, useState } from "react";
import { getDueState } from "./task-time.js";
import type { Task } from "./task-types.js";

interface TaskCardProps {
  task: Task;
  busy: boolean;
  onToggleComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  dragProps?: {
    draggable: true;
    onDragStart: (event: React.DragEvent<HTMLElement>) => void;
    onDragOver: (event: React.DragEvent<HTMLElement>) => void;
    onDrop: (event: React.DragEvent<HTMLElement>) => void;
    onDragEnd: () => void;
  };
}

export function TaskCard({
  task,
  busy,
  onToggleComplete,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  dragProps
}: TaskCardProps) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const due = getDueState(task.dueAt, now);
  const isActive = task.status === "ACTIVE";

  return (
    <article
      aria-label={`${task.title}${isActive ? "" : ", completed"}`}
      className={`task-card${isActive ? "" : " task-card-completed"}`}
      {...dragProps}
    >
      <div className="task-main">
        <button
          aria-label={isActive ? `Complete ${task.title}` : `Reactivate ${task.title}`}
          className={`completion-toggle${isActive ? "" : " completion-toggle-done"}`}
          disabled={busy}
          onClick={onToggleComplete}
          type="button"
        >
          {isActive ? "" : "✓"}
        </button>
        <div className="task-copy">
          <h3>{task.title}</h3>
          {!isActive && <span className="completed-label">Completed</span>}
          {due.kind === "unscheduled" && <span className="due-label">{due.label}</span>}
          {due.kind === "upcoming" && (
            <span className="due-label">
              Due {due.dueLabel} · <strong>In {due.remaining}</strong>
            </span>
          )}
          {due.kind === "overdue" && (
            <span className={`due-label${isActive ? " overdue" : ""}`}>
              Due {due.dueLabel}
              {isActive && <> · <strong>Overdue by {due.elapsed}</strong></>}
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        {isActive && (
          <>
            <button aria-label={`Move ${task.title} up`} className="icon-button" disabled={busy || !canMoveUp} onClick={onMoveUp} type="button">↑</button>
            <button aria-label={`Move ${task.title} down`} className="icon-button" disabled={busy || !canMoveDown} onClick={onMoveDown} type="button">↓</button>
          </>
        )}
        <button className="button button-secondary" disabled={busy} onClick={onEdit} type="button">Edit</button>
        <button className="button button-danger" disabled={busy} onClick={onDelete} type="button">Delete</button>
      </div>
    </article>
  );
}
