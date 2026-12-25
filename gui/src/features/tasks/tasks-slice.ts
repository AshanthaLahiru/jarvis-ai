import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RequestState, Task, TaskState } from "./task-types.js";

const idleRequest: RequestState = { status: "idle", error: null };
const initialState: TaskState = {
  tasks: [],
  lastConfirmedTasks: [],
  request: idleRequest
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    loadTasksRequested(state) {
      state.request = { status: "loading", error: null };
    },
    createTaskRequested(state, _action: PayloadAction<{ title: string; dueAt: string | null }>) {
      state.request = { status: "loading", error: null };
    },
    updateTaskRequested(state, _action: PayloadAction<{ id: string; title: string; dueAt: string | null }>) {
      state.request = { status: "loading", error: null };
    },
    completionRequested(state, _action: PayloadAction<{ id: string; completed: boolean }>) {
      state.request = { status: "loading", error: null };
    },
    deleteTaskRequested(state, _action: PayloadAction<{ id: string }>) {
      state.request = { status: "loading", error: null };
    },
    reorderTasksRequested(state, _action: PayloadAction<{ taskIds: string[] }>) {
      state.request = { status: "loading", error: null };
    },
    tasksLoaded(state, action: PayloadAction<Task[]>) {
      state.tasks = action.payload;
      state.lastConfirmedTasks = action.payload;
      state.request = { status: "succeeded", error: null };
    },
    taskSaved(state, action: PayloadAction<Task>) {
      const index = state.tasks.findIndex((task) => task.id === action.payload.id);
      if (index === -1) state.tasks.push(action.payload);
      else state.tasks[index] = action.payload;
      state.tasks.sort((left, right) => {
        if (left.status !== right.status) return left.status === "ACTIVE" ? -1 : 1;
        return (left.priorityPosition ?? Number.MAX_SAFE_INTEGER) -
          (right.priorityPosition ?? Number.MAX_SAFE_INTEGER);
      });
      state.lastConfirmedTasks = state.tasks;
      state.request = { status: "succeeded", error: null };
    },
    taskDeleted(state, action: PayloadAction<{ id: string }>) {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload.id);
      state.lastConfirmedTasks = state.tasks;
      state.request = { status: "succeeded", error: null };
    },
    tasksReordered(state, action: PayloadAction<Task[]>) {
      const completed = state.tasks.filter((task) => task.status === "COMPLETED");
      state.tasks = [...action.payload, ...completed];
      state.lastConfirmedTasks = state.tasks;
      state.request = { status: "succeeded", error: null };
    },
    requestFailed(state, action: PayloadAction<string>) {
      state.tasks = state.lastConfirmedTasks;
      state.request = { status: "failed", error: action.payload };
    },
    requestReset(state) {
      state.request = idleRequest;
    }
  }
});

export const tasksActions = tasksSlice.actions;
export default tasksSlice.reducer;
