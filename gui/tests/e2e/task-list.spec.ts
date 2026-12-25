import { expect, test, type Page } from "@playwright/test";

interface MockTask {
  id: string;
  title: string;
  status: "ACTIVE" | "COMPLETED";
  dueAt: string | null;
  priorityPosition: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

async function mockTaskApi(page: Page, initialTasks: MockTask[] = [], failCompletion = false) {
  const tasks = [...initialTasks];
  const updateInputs: Array<Record<string, unknown>> = [];
  let nextId = tasks.length + 1;

  await page.route("**/graphql", async (route) => {
    const { query, variables = {} } = route.request().postDataJSON() as {
      query: string;
      variables?: Record<string, unknown>;
    };
    const now = new Date().toISOString();
    let data: Record<string, unknown>;

    if (query.includes("query Tasks")) {
      data = {
        tasks: [...tasks].sort((left, right) => {
          if (left.status !== right.status) return left.status === "ACTIVE" ? -1 : 1;
          return (left.priorityPosition ?? Number.MAX_SAFE_INTEGER) -
            (right.priorityPosition ?? Number.MAX_SAFE_INTEGER);
        })
      };
    } else if (query.includes("mutation CreateTask")) {
      const input = variables.input as { title: string; dueAt: string | null };
      const task: MockTask = {
        id: `task-${nextId++}`,
        title: input.title,
        status: "ACTIVE",
        dueAt: input.dueAt,
        priorityPosition: tasks.filter((item) => item.status === "ACTIVE").length,
        createdAt: now,
        updatedAt: now,
        completedAt: null
      };
      tasks.push(task);
      data = { createTask: task };
    } else if (query.includes("mutation UpdateTask")) {
      updateInputs.push(variables);
      const task = tasks.find((item) => item.id === variables.id)!;
      Object.assign(task, variables.input, { updatedAt: now });
      data = { updateTask: task };
    } else if (query.includes("mutation SetTaskCompletion")) {
      if (failCompletion) {
        await route.fulfill({ json: { errors: [{ message: "Task service unavailable" }] } });
        return;
      }
      const task = tasks.find((item) => item.id === variables.id)!;
      const completed = variables.completed as boolean;
      task.status = completed ? "COMPLETED" : "ACTIVE";
      task.completedAt = completed ? now : null;
      task.priorityPosition = completed
        ? null
        : tasks.filter((item) => item.status === "ACTIVE").length;
      if (completed) {
        tasks.filter((item) => item.status === "ACTIVE").forEach((item, index) => {
          item.priorityPosition = index;
        });
      }
      data = { setTaskCompletion: task };
    } else if (query.includes("mutation DeleteTask")) {
      const index = tasks.findIndex((item) => item.id === variables.id);
      tasks.splice(index, 1);
      tasks.filter((item) => item.status === "ACTIVE").forEach((item, position) => {
        item.priorityPosition = position;
      });
      data = { deleteTask: true };
    } else if (query.includes("mutation ReorderTasks")) {
      const ids = variables.taskIds as string[];
      const reordered = ids.map((id, priorityPosition) => {
        const task = tasks.find((item) => item.id === id)!;
        task.priorityPosition = priorityPosition;
        return task;
      });
      data = { reorderTasks: reordered };
    } else {
      throw new Error(`Unhandled GraphQL operation: ${query}`);
    }

    await route.fulfill({ json: { data } });
  });

  return { tasks, updateInputs };
}

const existingTask: MockTask = {
  id: "task-existing",
  title: "Keep confirmed",
  status: "ACTIVE",
  dueAt: null,
  priorityPosition: 0,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
  completedAt: null
};

test("supports task lifecycle, priority, due states, and widget status at phone widths", async ({ page }) => {
  const { tasks, updateInputs } = await mockTaskApi(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle task controls" }).click();

  for (const title of ["One", "Two", "Three"]) {
    await page.getByLabel("Task title").fill(title);
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }

  await page.getByRole("button", { name: "Move Three up" }).click();
  await expect(page.locator(".task-card h3")).toHaveText(["One", "Three", "Two"]);
  await page.reload();
  await page.getByRole("button", { name: "Toggle task controls" }).click();
  await expect(page.locator(".task-card h3")).toHaveText(["One", "Three", "Two"]);

  const one = page.getByRole("article", { name: "One" });
  await one.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Due date and time").fill("2099-12-31T10:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(one.locator(".due-label strong")).toContainText("In");

  await one.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Due date and time").fill("2000-01-01T00:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(one.locator(".due-label strong")).toContainText("Overdue by");

  await page.getByRole("button", { name: "Complete Three" }).click();
  await expect(page.getByRole("article", { name: "Three, completed" })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("article", { name: "Two" }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("article", { name: "Two" })).toHaveCount(0);

  await page.getByRole("button", { name: "Toggle task controls" }).click();
  await expect(page.getByText("1 active")).toBeVisible();
  await expect(page.getByText("Overdue")).toBeVisible();
  await page.getByRole("button", { name: "Toggle task controls" }).click();
  await one.getByRole("button", { name: "Edit" }).click();
  const dueTime = page.getByLabel("Due date and time");
  await dueTime.fill("");
  await expect(dueTime).toHaveValue("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(() => updateInputs.length).toBe(3);
  expect(updateInputs.at(-1)?.input).toMatchObject({ dueAt: null });
  await expect.poll(() => tasks.find((task) => task.title === "One")?.dueAt).toBeNull();
  await expect(one.getByText("No due time set")).toBeVisible();
  await page.getByRole("button", { name: "Toggle task controls" }).click();
  await expect(page.getByText("Overdue")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(320);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390);
});

test("keeps confirmed tasks visible and ends processing when an action fails", async ({ page }) => {
  await mockTaskApi(page, [existingTask], true);
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle task controls" }).click();
  await page.getByRole("button", { name: "Complete Keep confirmed" }).click();

  await expect(page.getByRole("alert")).toContainText("Task service unavailable");
  await expect(page.getByRole("article", { name: "Keep confirmed" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Complete Keep confirmed" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Toggle task controls" })).toHaveAttribute("aria-expanded", "true");
});
