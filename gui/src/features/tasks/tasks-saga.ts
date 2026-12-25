import { call, put, takeEvery, takeLatest } from "redux-saga/effects";
import type { SagaIterator } from "redux-saga";
import { graphqlRequest } from "../../shared/graphql-client.js";
import type { Task } from "./task-types.js";
import { tasksActions } from "./tasks-slice.js";

let graphqlUrl = "/graphql";

export function setTaskGraphQLUrl(url: string): void {
  graphqlUrl = url;
}

const TASKS_QUERY = `query Tasks { tasks { id title status dueAt priorityPosition createdAt updatedAt completedAt } }`;
const CREATE_TASK = `mutation CreateTask($input: CreateTaskInput!) { createTask(input: $input) { id title status dueAt priorityPosition createdAt updatedAt completedAt } }`;
const UPDATE_TASK = `mutation UpdateTask($id: ID!, $input: UpdateTaskInput!) { updateTask(id: $id, input: $input) { id title status dueAt priorityPosition createdAt updatedAt completedAt } }`;
const SET_COMPLETION = `mutation SetTaskCompletion($id: ID!, $completed: Boolean!) { setTaskCompletion(id: $id, completed: $completed) { id title status dueAt priorityPosition createdAt updatedAt completedAt } }`;
const DELETE_TASK = `mutation DeleteTask($id: ID!) { deleteTask(id: $id) }`;
const REORDER_TASKS = `mutation ReorderTasks($taskIds: [ID!]!) { reorderTasks(taskIds: $taskIds) { id title status dueAt priorityPosition createdAt updatedAt completedAt } }`;

function* loadTasks(): SagaIterator {
  try {
    const result: { tasks: Task[] } = yield call(graphqlRequest, graphqlUrl, TASKS_QUERY);
    yield put(tasksActions.tasksLoaded(result.tasks));
  } catch (error) {
    yield put(tasksActions.requestFailed(error instanceof Error ? error.message : "Unable to load tasks"));
  }
}

function* createTask(action: ReturnType<typeof tasksActions.createTaskRequested>): SagaIterator {
  try {
    const result: { createTask: Task } = yield call(graphqlRequest, graphqlUrl, CREATE_TASK, {
      input: action.payload
    });
    yield put(tasksActions.taskSaved(result.createTask));
  } catch (error) {
    yield put(tasksActions.requestFailed(error instanceof Error ? error.message : "Unable to create task"));
  }
}

function* updateTask(action: ReturnType<typeof tasksActions.updateTaskRequested>): SagaIterator {
  try {
    const { id, ...input } = action.payload;
    const result: { updateTask: Task } = yield call(graphqlRequest, graphqlUrl, UPDATE_TASK, { id, input });
    yield put(tasksActions.taskSaved(result.updateTask));
  } catch (error) {
    yield put(tasksActions.requestFailed(error instanceof Error ? error.message : "Unable to update task"));
  }
}

function* setCompletion(action: ReturnType<typeof tasksActions.completionRequested>): SagaIterator {
  try {
    const result: { setTaskCompletion: Task } = yield call(
      graphqlRequest,
      graphqlUrl,
      SET_COMPLETION,
      action.payload
    );
    yield put(tasksActions.taskSaved(result.setTaskCompletion));
  } catch (error) {
    yield put(tasksActions.requestFailed(error instanceof Error ? error.message : "Unable to update task"));
  }
}

function* deleteTask(action: ReturnType<typeof tasksActions.deleteTaskRequested>): SagaIterator {
  try {
    yield call(graphqlRequest, graphqlUrl, DELETE_TASK, { id: action.payload.id });
    yield put(tasksActions.taskDeleted(action.payload));
  } catch (error) {
    yield put(tasksActions.requestFailed(error instanceof Error ? error.message : "Unable to delete task"));
  }
}

function* reorderTasks(action: ReturnType<typeof tasksActions.reorderTasksRequested>): SagaIterator {
  try {
    const result: { reorderTasks: Task[] } = yield call(
      graphqlRequest,
      graphqlUrl,
      REORDER_TASKS,
      action.payload
    );
    yield put(tasksActions.tasksReordered(result.reorderTasks));
  } catch (error) {
    yield put(tasksActions.requestFailed(error instanceof Error ? error.message : "Unable to reorder tasks"));
  }
}

export function* tasksSaga(): SagaIterator {
  yield takeLatest(tasksActions.loadTasksRequested.type, loadTasks);
  yield takeEvery(tasksActions.createTaskRequested.type, createTask);
  yield takeEvery(tasksActions.updateTaskRequested.type, updateTask);
  yield takeEvery(tasksActions.completionRequested.type, setCompletion);
  yield takeEvery(tasksActions.deleteTaskRequested.type, deleteTask);
  yield takeEvery(tasksActions.reorderTasksRequested.type, reorderTasks);
}
