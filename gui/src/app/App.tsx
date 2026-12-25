import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "./hooks.js";
import { JarvisWidget } from "../features/jarvis/JarvisWidget.js";
import { TaskView } from "../features/tasks/TaskView.js";
import { tasksActions } from "../features/tasks/tasks-slice.js";

export function App() {
  const dispatch = useAppDispatch();
  const viewMode = useAppSelector((state) => state.jarvis.viewMode);

  useEffect(() => {
    dispatch(tasksActions.loadTasksRequested());
  }, [dispatch]);

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a aria-label="Jarvis home" className="wordmark" href="/">
          <span className="wordmark-symbol">J</span>
          <span>JARVIS<span className="wordmark-dot">.</span></span>
        </a>
        <span className="workspace-label">PERSONAL COMMAND</span>
      </header>
      {viewMode === "EXPANDED" ? (
        <TaskView />
      ) : (
        <section className="welcome-view">
          <p className="eyebrow">PERSONAL COMMAND</p>
          <h1>Your day,<br /><span>in focus.</span></h1>
          <p>Open your task controls to plan the next thing that matters.</p>
          <div className="widget-hint">Tap Jarvis to open your priorities</div>
        </section>
      )}
      <JarvisWidget />
    </div>
  );
}
