import { describe, expect, it } from "vitest";
import { getDueState, localInputToIso, toLocalDateTimeInput } from "../../src/features/tasks/task-time.js";

describe("task time presentation", () => {
  it("distinguishes unscheduled, upcoming, and overdue tasks", () => {
    expect(getDueState(null, 0)).toEqual({ kind: "unscheduled", label: "No due time set" });
    expect(getDueState(new Date(120_000).toISOString(), 0)).toMatchObject({
      kind: "upcoming",
      remaining: "2m"
    });
    expect(getDueState(new Date(-120_000).toISOString(), 0)).toMatchObject({
      kind: "overdue",
      elapsed: "2m"
    });
  });

  it("round trips a local input as an absolute timestamp", () => {
    const value = localInputToIso("2026-12-25T09:30");
    expect(value).not.toBeNull();
    expect(toLocalDateTimeInput(value!)).toBe("2026-12-25T09:30");
  });

  it("rejects a local time that is normalized by a daylight-saving transition", () => {
    const original = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(() => localInputToIso("2026-03-08T02:30")).toThrow(/daylight-saving/);
    } finally {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    }
  });
});
