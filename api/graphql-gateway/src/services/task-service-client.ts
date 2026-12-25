import { GraphQLError } from "graphql";
import { config } from "../config/index.js";
import type { Task } from "../types/task.js";

export interface TaskInput {
  title: string;
  dueAt?: string | null;
}

export interface TaskUpdate {
  title?: string;
  dueAt?: string | null;
}

export class TaskServiceClient {
  constructor(
    private readonly baseUrl = config.taskServiceUrl,
    private readonly timeoutMs = config.requestTimeoutMs,
    private readonly fetcher: typeof fetch = fetch
  ) {}

  async list(): Promise<Task[]> {
    return this.request<Task[]>("/api/v1/tasks");
  }

  async create(input: TaskInput): Promise<Task> {
    return this.request<Task>("/api/v1/tasks", {
      method: "POST",
      body: JSON.stringify(input)
    });
  }

  async update(id: string, input: TaskUpdate): Promise<Task> {
    return this.request<Task>(`/api/v1/tasks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  }

  async setCompletion(id: string, completed: boolean): Promise<Task> {
    return this.request<Task>(`/api/v1/tasks/${encodeURIComponent(id)}/completion`, {
      method: "PUT",
      body: JSON.stringify({ completed })
    });
  }

  async delete(id: string): Promise<boolean> {
    await this.request<void>(`/api/v1/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
    return true;
  }

  async reorder(taskIds: string[]): Promise<Task[]> {
    return this.request<Task[]>("/api/v1/tasks/order", {
      method: "PUT",
      body: JSON.stringify({ taskIds })
    });
  }

  private async request<T>(
    path: string,
    init: RequestInit = {}
  ): Promise<T> {
    let response: Response;
    try {
      response = await this.fetcher(`${this.baseUrl}${path}`, {
        ...init,
        headers: { "content-type": "application/json", ...init.headers },
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      throw new GraphQLError("Task service is unavailable", {
        extensions: { code: "SERVICE_UNAVAILABLE", cause: error }
      });
    }

    if (!response.ok) {
      let body: { code?: string; message?: string } = {};
      try {
        body = (await response.json()) as typeof body;
      } catch {
        body = {};
      }
      const code =
        response.status === 404
          ? "NOT_FOUND"
          : response.status === 409
            ? "CONFLICT"
            : response.status === 422
              ? "BAD_USER_INPUT"
              : "SERVICE_UNAVAILABLE";
      throw new GraphQLError(body.message ?? "Task service request failed", {
        extensions: { code, serviceCode: body.code, httpStatus: response.status }
      });
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }
}
