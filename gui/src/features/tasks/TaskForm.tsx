import { useEffect, useState, type FormEvent } from "react";
import { localInputToIso, toLocalDateTimeInput } from "./task-time.js";
import type { Task } from "./task-types.js";

interface TaskFormProps {
  task?: Task;
  busy: boolean;
  onSubmit: (title: string, dueAt: string | null) => void;
  onCancel?: () => void;
}

export function TaskForm({ task, busy, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [dueAt, setDueAt] = useState(toLocalDateTimeInput(task?.dueAt ?? null));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(task?.title ?? "");
    setDueAt(toLocalDateTimeInput(task?.dueAt ?? null));
    setError(null);
  }, [task]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Enter a task title.");
      return;
    }
    try {
      onSubmit(trimmedTitle, localInputToIso(dueAt));
      setError(null);
      if (!task) {
        setTitle("");
        setDueAt("");
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Task could not be saved.");
    }
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <label>
        Task title
        <input
          autoComplete="off"
          maxLength={500}
          onChange={(event) => setTitle(event.currentTarget.value)}
          placeholder="What needs to get done?"
          aria-required="true"
          value={title}
        />
      </label>
      <label>
        Due date and time <span className="optional-label">optional</span>
        <input
          onInput={(event) => setDueAt(event.currentTarget.value)}
          type="datetime-local"
          value={dueAt}
        />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-primary" disabled={busy} type="submit">
          {busy ? "Saving…" : task ? "Save changes" : "Add task"}
        </button>
        {onCancel && (
          <button className="button button-secondary" disabled={busy} onClick={onCancel} type="button">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
