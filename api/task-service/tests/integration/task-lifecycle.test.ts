import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TaskService } from "../../src/application/task-service.js";
import { pool } from "../../src/persistence/database.js";
import { migrate } from "../../src/persistence/migration-runner.js";

const enabled = Boolean(process.env.TEST_DATABASE_URL);
const integration = enabled ? describe : describe.skip;

integration("PostgreSQL task lifecycle", () => {
  const service = new TaskService();
  beforeAll(async () => {
    await migrate();
    await pool.query("DELETE FROM tasks");
  });
  afterAll(async () => {
    await pool.query("DELETE FROM tasks");
  });

  it("persists task lifecycle state and removes completed tasks from priority ordering", async () => {
    const first = await service.create({ title: "  First task  " });
    const second = await service.create({ title: "Second task" });
    expect(first.title).toBe("First task");
    expect(second.priorityPosition).toBe(1);

    const completed = await service.setCompletion(first.id, true);
    expect(completed.status).toBe("COMPLETED");
    expect(completed.priorityPosition).toBeNull();
    expect(completed.completedAt).not.toBeNull();
    expect((await service.list()).map((task) => task.id)).toContain(second.id);

    const reactivated = await service.setCompletion(first.id, false);
    expect(reactivated.status).toBe("ACTIVE");
    expect(reactivated.completedAt).toBeNull();
    expect(reactivated.priorityPosition).toBe(1);

    await service.delete(second.id);
    expect((await service.list()).some((task) => task.id === second.id)).toBe(false);
  });
});
