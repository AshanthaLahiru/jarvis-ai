import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { App } from "./app/App.js";
import { makeStore } from "./app/store.js";
import { loadGuiConfig } from "./config/index.js";
import { setTaskGraphQLUrl } from "./features/tasks/tasks-saga.js";
import "./styles.css";

async function bootstrap() {
  const root = document.getElementById("root");
  if (!root) throw new Error("Application root element is missing");
  try {
    const config = await loadGuiConfig();
    setTaskGraphQLUrl(config.graphqlUrl);
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <Provider store={makeStore()}>
          <App />
        </Provider>
      </React.StrictMode>
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Runtime configuration is invalid";
    ReactDOM.createRoot(root).render(
      <main className="startup-error" role="alert">
        <h1>Jarvis could not start</h1>
        <p>{message}</p>
      </main>
    );
  }
}

void bootstrap();
