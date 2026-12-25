import { TaskServiceClient, type TaskInput, type TaskUpdate } from "./task-service-client.js";
import type { Task } from "../types/task.js";

export class TasksService {
  constructor(private readonly client = new TaskServiceClient()) {}

  list(): Promise<Task[]> {
    return this.client.list();
  }

  create(input: TaskInput): Promise<Task> {
    return this.client.create(input);
  }

  update(id: string, input: TaskUpdate): Promise<Task> {
    return this.client.update(id, input);
  }

  setCompletion(id: string, completed: boolean): Promise<Task> {
    return this.client.setCompletion(id, completed);
  }

  delete(id: string): Promise<boolean> {
    return this.client.delete(id);
  }

  reorder(taskIds: string[]): Promise<Task[]> {
    return this.client.reorder(taskIds);
  }
}
