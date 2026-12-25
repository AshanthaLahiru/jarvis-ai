import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TaskService } from "../../src/application/task-service.js";
import { TaskOrderConflictError } from "../../src/domain/task.js";
import { pool } from "../../src/persistence/database.js";
import { migrate } from "../../src/persistence/migration-runner.js";

const integration = process.env.TEST_DATABASE_URL ? describe : describe.skip;

integration("PostgreSQL atomic ordering", () => {
  const service = new TaskService();
  beforeAll(async () => {
    await migrate();
    await pool.query("DELETE FROM tasks");
  });
  afterAll(async () => {
    await pool.query("DELETE FROM tasks");
  });

  it("accepts the complete active ID set and rejects stale orders without partial updates", async () => {
    const a = await service.create({ title: "A" });
    const b = await service.create({ title: "B" });
    const c = await service.create({ title: "C" });
    const reordered = await service.reorder([c.id, a.id, b.id]);
    expect(reordered.map((task) => task.id)).toEqual([c.id, a.id, b.id]);

    const completed = await service.create({ title: "Completed" });
    await service.setCompletion(completed.id, true);
    await expect(service.reorder([c.id, a.id])).rejects.toBeInstanceOf(TaskOrderConflictError);
    await expect(service.reorder([c.id, a.id, a.id])).rejects.toBeInstanceOf(TaskOrderConflictError);
    await expect(service.reorder([c.id, a.id, completed.id])).rejects.toBeInstanceOf(TaskOrderConflictError);
    await expect(service.reorder([c.id, a.id, "00000000-0000-4000-8000-000000000099"]))
      .rejects.toBeInstanceOf(TaskOrderConflictError);
    expect((await service.list()).filter((task) => task.status === "ACTIVE").map((task) => task.id))
      .toEqual([c.id, a.id, b.id]);
  });
});
