import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TaskService } from "../../src/application/task-service.js";
import { pool } from "../../src/persistence/database.js";
import { migrate } from "../../src/persistence/migration-runner.js";

const integration = process.env.TEST_DATABASE_URL ? describe : describe.skip;

integration("PostgreSQL task due times", () => {
  const service = new TaskService();
  beforeAll(async () => {
    await migrate();
    await pool.query("DELETE FROM tasks");
  });
  afterAll(async () => {
    await pool.query("DELETE FROM tasks");
  });

  it("persists an offset timestamp, allows clearing, and leaves task status unchanged", async () => {
    const dueAt = "2026-12-26T09:30:00-06:00";
    const task = await service.create({ title: "Scheduled", dueAt });
    expect(task.dueAt).toBe(new Date(dueAt).toISOString());

    const cleared = await service.update(task.id, { dueAt: null });
    expect(cleared.dueAt).toBeNull();
    expect(cleared.status).toBe("ACTIVE");

    const completed = await service.setCompletion(task.id, true);
    expect(completed.status).toBe("COMPLETED");
  });
});
