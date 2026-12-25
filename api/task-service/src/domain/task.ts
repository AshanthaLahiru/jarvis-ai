export type TaskStatus = "ACTIVE" | "COMPLETED";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  dueAt: string | null;
  priorityPosition: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface CreateTaskInput {
  title: string;
  dueAt?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  dueAt?: string | null;
}

export class TaskValidationError extends Error {
  readonly statusCode = 422;

  constructor(message: string) {
    super(message);
    this.name = "TaskValidationError";
  }
}

export class TaskNotFoundError extends Error {
  readonly statusCode = 404;

  constructor() {
    super("Task not found");
    this.name = "TaskNotFoundError";
  }
}

export class TaskOrderConflictError extends Error {
  readonly statusCode = 409;

  constructor() {
    super("Task order does not match the current active task list");
    this.name = "TaskOrderConflictError";
  }
}

export function normalizeTitle(title: string): string {
  const normalized = title.trim();
  if (!normalized) throw new TaskValidationError("Title must not be empty");
  return normalized;
}

export function validateDueAt(value: string | null | undefined): string | null | undefined {
  if (value === undefined || value === null) return value;
  const rfc3339 =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  if (!rfc3339.test(value) || Number.isNaN(Date.parse(value))) {
    throw new TaskValidationError("Due time must be an RFC 3339 timestamp with an offset");
  }
  return new Date(value).toISOString();
}
