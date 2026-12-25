import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import jarvisReducer from "../features/jarvis/jarvis-slice.js";
import tasksReducer from "../features/tasks/tasks-slice.js";
import { tasksSaga } from "../features/tasks/tasks-saga.js";

export function makeStore() {
  const sagaMiddleware = createSagaMiddleware();
  const store = configureStore({
    reducer: { jarvis: jarvisReducer, tasks: tasksReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware)
  });
  sagaMiddleware.run(tasksSaga);
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
