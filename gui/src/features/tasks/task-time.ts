export type DueState =
  | { kind: "unscheduled"; label: string }
  | { kind: "upcoming"; dueLabel: string; remaining: string }
  | { kind: "overdue"; dueLabel: string; elapsed: string };

function durationLabel(milliseconds: number, roundUp = false): string {
  const minuteCount = milliseconds / 60_000;
  const minutes = Math.max(0, roundUp ? Math.ceil(minuteCount) : Math.floor(minuteCount));
  const days = Math.floor(minutes / 1_440);
  const hours = Math.floor((minutes % 1_440) / 60);
  const remainingMinutes = minutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${remainingMinutes}m`;
  return `${remainingMinutes}m`;
}

export function getDueState(dueAt: string | null, now = Date.now()): DueState {
  if (!dueAt) return { kind: "unscheduled", label: "No due time set" };
  const timestamp = Date.parse(dueAt);
  if (Number.isNaN(timestamp)) throw new Error("Task due time is invalid");
  const dueLabel = new Date(timestamp).toLocaleString();
  if (timestamp > now) {
    return { kind: "upcoming", dueLabel, remaining: durationLabel(timestamp - now, true) };
  }
  return { kind: "overdue", dueLabel, elapsed: durationLabel(now - timestamp) };
}

export function toLocalDateTimeInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const pad = (item: number) => String(item).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function localInputToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Enter a valid due date and time");
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart!.split("-").map(Number);
  const [hour, minute] = timePart!.split(":").map(Number);
  if (
    date.getFullYear() !== year ||
    date.getMonth() + 1 !== month ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) {
    throw new Error("That local time does not exist because of a daylight-saving transition");
  }
  return date.toISOString();
}
