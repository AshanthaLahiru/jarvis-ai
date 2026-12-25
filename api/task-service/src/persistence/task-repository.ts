import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { pool } from "./database.js";
import type { CreateTaskInput, Task, UpdateTaskInput } from "../domain/task.js";
import { TaskNotFoundError, TaskOrderConflictError } from "../domain/task.js";

interface TaskRow {
  id: string;
  title: string;
  status: Task["status"];
  due_at: Date | null;
  priority_position: number | null;
  created_at: Date;
  updated_at: Date;
  completed_at: Date | null;
}

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    dueAt: row.due_at?.toISOString() ?? null,
    priorityPosition: row.priority_position,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    completedAt: row.completed_at?.toISOString() ?? null
  };
}

async function compactActivePositions(client: PoolClient): Promise<void> {
  const { rows } = await client.query<{ id: string }>(
    "SELECT id FROM tasks WHERE status = 'ACTIVE' ORDER BY priority_position, created_at, id"
  );
  for (const [position, task] of rows.entries()) {
    await client.query(
      "UPDATE tasks SET priority_position = $1, updated_at = NOW() WHERE id = $2",
      [position, task.id]
    );
  }
}

export class TaskRepository {
  async list(): Promise<Task[]> {
    const { rows } = await pool.query<TaskRow>(
      `SELECT * FROM tasks
       ORDER BY CASE WHEN status = 'ACTIVE' THEN 0 ELSE 1 END,
                priority_position NULLS LAST, created_at, id`
    );
    return rows.map(mapTask);
  }

  async create(input: CreateTaskInput): Promise<Task> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET CONSTRAINTS tasks_active_priority_unique DEFERRED");
      const { rows: positionRows } = await client.query<{ next_position: number }>(
        "SELECT COALESCE(MAX(priority_position) + 1, 0) AS next_position FROM tasks WHERE status = 'ACTIVE'"
      );
      const { rows } = await client.query<TaskRow>(
        `INSERT INTO tasks (id, title, due_at, priority_position)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [randomUUID(), input.title, input.dueAt ?? null, positionRows[0]?.next_position ?? 0]
      );
      await client.query("COMMIT");
      return mapTask(rows[0]!);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async update(id: string, input: UpdateTaskInput): Promise<Task> {
    const fields: string[] = [];
    const values: unknown[] = [id];
    if (input.title !== undefined) {
      values.push(input.title);
      fields.push(`title = $${values.length}`);
    }
    if (input.dueAt !== undefined) {
      values.push(input.dueAt);
      fields.push(`due_at = $${values.length}`);
    }
    values.push(new Date());
    fields.push(`updated_at = $${values.length}`);
    const { rows } = await pool.query<TaskRow>(
      `UPDATE tasks SET ${fields.join(", ")} WHERE id = $1 RETURNING *`,
      values
    );
    if (!rows[0]) throw new TaskNotFoundError();
    return mapTask(rows[0]);
  }

  async setCompletion(id: string, completed: boolean): Promise<Task> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET CONSTRAINTS tasks_active_priority_unique DEFERRED");
      const { rows } = await client.query<TaskRow>(
        "SELECT * FROM tasks WHERE id = $1 FOR UPDATE",
        [id]
      );
      const task = rows[0];
      if (!task) throw new TaskNotFoundError();
      if ((task.status === "COMPLETED") === completed) {
        await client.query("COMMIT");
        return mapTask(task);
      }
      if (completed) {
        await client.query(
          "UPDATE tasks SET status = 'COMPLETED', priority_position = NULL, completed_at = NOW(), updated_at = NOW() WHERE id = $1",
          [id]
        );
        await compactActivePositions(client);
      } else {
        const { rows: positionRows } = await client.query<{ next_position: number }>(
          "SELECT COALESCE(MAX(priority_position) + 1, 0) AS next_position FROM tasks WHERE status = 'ACTIVE'"
        );
        await client.query(
          "UPDATE tasks SET status = 'ACTIVE', priority_position = $1, completed_at = NULL, updated_at = NOW() WHERE id = $2",
          [positionRows[0]?.next_position ?? 0, id]
        );
      }
      const { rows: updated } = await client.query<TaskRow>(
        "SELECT * FROM tasks WHERE id = $1",
        [id]
      );
      await client.query("COMMIT");
      return mapTask(updated[0]!);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async delete(id: string): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET CONSTRAINTS tasks_active_priority_unique DEFERRED");
      const { rows } = await client.query<{ status: Task["status"] }>(
        "DELETE FROM tasks WHERE id = $1 RETURNING status",
        [id]
      );
      if (!rows[0]) throw new TaskNotFoundError();
      if (rows[0].status === "ACTIVE") await compactActivePositions(client);
      await client.query("COMMIT");
      return true;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async reorder(taskIds: string[]): Promise<Task[]> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SET CONSTRAINTS tasks_active_priority_unique DEFERRED");
      const { rows: activeRows } = await client.query<{ id: string }>(
        "SELECT id FROM tasks WHERE status = 'ACTIVE' ORDER BY priority_position FOR UPDATE"
      );
      const activeIds = activeRows.map((task) => task.id);
      if (
        taskIds.length !== activeIds.length ||
        new Set(taskIds).size !== taskIds.length ||
        taskIds.some((id) => !activeIds.includes(id))
      ) {
        throw new TaskOrderConflictError();
      }
      for (const [position, id] of taskIds.entries()) {
        await client.query(
          "UPDATE tasks SET priority_position = $1, updated_at = NOW() WHERE id = $2",
          [position, id]
        );
      }
      const { rows } = await client.query<TaskRow>(
        "SELECT * FROM tasks WHERE status = 'ACTIVE' ORDER BY priority_position"
      );
      await client.query("COMMIT");
      return rows.map(mapTask);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}
