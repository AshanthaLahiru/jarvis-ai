import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks.js";
import { jarvisActions } from "./jarvis-slice.js";

export function JarvisWidget() {
  const [, setMinute] = useState(0);
  const dispatch = useAppDispatch();
  const viewMode = useAppSelector((state) => state.jarvis.viewMode);
  const { tasks, request } = useAppSelector((state) => state.tasks);
  const active = tasks.filter((task) => task.status === "ACTIVE");
  const overdue = active.some((task) => task.dueAt !== null && Date.parse(task.dueAt) < Date.now());
  const busy = request.status === "loading";
  const expanded = viewMode === "EXPANDED";

  useEffect(() => {
    const interval = window.setInterval(() => setMinute((value) => value + 1), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <button
      aria-expanded={expanded}
      aria-label={busy ? "Jarvis is thinking, toggle task controls" : "Toggle task controls"}
      className={`jarvis-widget${busy ? " jarvis-thinking" : ""}${expanded ? " jarvis-compact" : ""}`}
      onClick={() => dispatch(jarvisActions.toggleView())}
      type="button"
    >
      <span aria-hidden="true" className="jarvis-core"><span className="jarvis-ring" /></span>
      <span className="jarvis-name">JARVIS</span>
      {!busy && !expanded && (
        <span className="widget-status">
          <span>{active.length} active</span>
          {overdue && <span className="widget-overdue">Overdue</span>}
        </span>
      )}
      {busy && <span className="thinking-label">Thinking</span>}
    </button>
  );
}
