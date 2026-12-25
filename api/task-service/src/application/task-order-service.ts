import type { Task } from "../domain/task.js";
import { TaskRepository } from "../persistence/task-repository.js";

export class TaskOrderService {
  constructor(private readonly repository = new TaskRepository()) {}

  reorder(taskIds: string[]): Promise<Task[]> {
    return this.repository.reorder(taskIds);
  }
}
