import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks.js";
import { tasksActions } from "./tasks-slice.js";
import type { Task } from "./task-types.js";
import { TaskForm } from "./TaskForm.js";
import { TaskList } from "./TaskList.js";

export function TaskView() {
  const dispatch = useAppDispatch();
  const { tasks, request } = useAppSelector((state) => state.tasks);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const busy = request.status === "loading";
  const activeCount = tasks.filter((task) => task.status === "ACTIVE").length;

  function saveTask(title: string, dueAt: string | null) {
    if (editingTask) {
      dispatch(tasksActions.updateTaskRequested({ id: editingTask.id, title, dueAt }));
      setEditingTask(null);
    } else {
      dispatch(tasksActions.createTaskRequested({ title, dueAt }));
    }
  }

  function toggleComplete(task: Task) {
    dispatch(tasksActions.completionRequested({
      id: task.id,
      completed: task.status === "ACTIVE"
    }));
  }

  function removeTask(task: Task) {
    if (window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      dispatch(tasksActions.deleteTaskRequested({ id: task.id }));
    }
  }

  return (
    <main className="task-view" aria-labelledby="task-heading">
      <header className="view-header">
        <div>
          <p className="eyebrow">YOUR PRIORITIES</p>
          <h1 id="task-heading">Task control</h1>
          <p className="view-description">A clear view of what matters next.</p>
        </div>
        <span className="task-count">{activeCount} active</span>
      </header>
      {request.error && (
        <div className="error-banner" role="alert">
          <span>{request.error}</span>
          <button className="icon-button" aria-label="Dismiss error" onClick={() => dispatch(tasksActions.requestReset())} type="button">×</button>
        </div>
      )}
      <section aria-label={editingTask ? "Edit task" : "Add a task"} className="composer">
        <TaskForm
          busy={busy}
          {...(editingTask ? { onCancel: () => setEditingTask(null) } : {})}
          onSubmit={saveTask}
          {...(editingTask ? { task: editingTask } : {})}
        />
      </section>
      {busy && <p aria-live="polite" className="loading-label">Jarvis is thinking…</p>}
      <TaskList
        busy={busy}
        onDelete={removeTask}
        onEdit={setEditingTask}
        onReorder={(taskIds) => dispatch(tasksActions.reorderTasksRequested({ taskIds }))}
        onToggleComplete={toggleComplete}
        tasks={tasks}
      />
    </main>
  );
}
