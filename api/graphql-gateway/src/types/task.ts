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
