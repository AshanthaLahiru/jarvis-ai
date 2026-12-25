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

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

export interface RequestState {
  status: RequestStatus;
  error: string | null;
}

export interface TaskState {
  tasks: Task[];
  request: RequestState;
  lastConfirmedTasks: Task[];
}
