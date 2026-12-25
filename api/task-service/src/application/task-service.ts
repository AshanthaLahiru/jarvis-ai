import {
  normalizeTitle,
  TaskValidationError,
  validateDueAt,
  type CreateTaskInput,
  type Task,
  type UpdateTaskInput
} from "../domain/task.js";
import { TaskRepository } from "../persistence/task-repository.js";

export class TaskService {
  constructor(private readonly repository = new TaskRepository()) {}

  list(): Promise<Task[]> {
    return this.repository.list();
  }

  create(input: CreateTaskInput): Promise<Task> {
    const dueAt = validateDueAt(input.dueAt);
    const task: CreateTaskInput = {
      title: normalizeTitle(input.title),
      ...(dueAt !== undefined ? { dueAt } : {})
    };
    return this.repository.create(task);
  }

  update(id: string, input: UpdateTaskInput): Promise<Task> {
    const update: UpdateTaskInput = {};
    if (input.title !== undefined) update.title = normalizeTitle(input.title);
    if (input.dueAt !== undefined) {
      update.dueAt = validateDueAt(input.dueAt) ?? null;
    }
    if (Object.keys(update).length === 0) {
      throw new TaskValidationError("At least one task field must be provided");
    }
    return this.repository.update(id, update);
  }

  setCompletion(id: string, completed: boolean): Promise<Task> {
    return this.repository.setCompletion(id, completed);
  }

  delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }

  reorder(taskIds: string[]): Promise<Task[]> {
    return this.repository.reorder(taskIds);
  }
}
