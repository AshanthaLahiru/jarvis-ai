# Quickstart: Jarvis Task List Controls

This guide defines local setup and end-to-end validation for the `gui/` and `api/`
applications.

## Prerequisites

- Node.js 20 or newer and npm.
- PostgreSQL available for the task service.
- GUI runtime configuration containing the public GraphQL URL.
- API runtime configuration for the GraphQL-to-REST URL, database connection,
  service ports, CORS origins, request timeouts, and connection-pool size.
- A local environment file may hold local-only values; it must not be committed.
- Apply the task-service migrations before starting API services.

## Start the applications

1. Run `npm install` from the repository root.
2. Copy `api/config/examples/task-service.env.example` to `api/task-service/.env` and
   `api/config/examples/graphql-gateway.env.example` to `api/graphql-gateway/.env`;
   configure a local PostgreSQL role/database and the internal service URL.
3. Start PostgreSQL and apply migrations with
   `npm run migrate --workspace @jarvis/task-service`.
4. Run `npm run dev --workspace @jarvis/task-service`, then confirm
   `http://localhost:4001/health/ready` reports ready.
5. Run `npm run dev --workspace @jarvis/graphql-gateway`, then confirm a GraphQL task
   query reaches the REST task service.
6. Run `npm run dev --workspace @jarvis/gui` and open the app on desktop and mobile.

## End-to-end validation scenarios

### Mobile-responsive task management

1. Open the task view at a 320 CSS-pixel viewport and a common phone-width viewport.
2. Confirm primary task content and controls fit without horizontal page scrolling.
3. Create, complete, and edit a task using touch interactions; no action may require
   hover.
4. Reorder tasks using the non-dragging priority control and confirm the priority order
   is retained.
5. Toggle the Jarvis widget and review active-count and overdue status at both viewport
   widths.

### Task lifecycle and persistence

1. Open the circular Jarvis widget and verify the expanded task view appears in place.
2. Create a task with a title and verify it appears at the top of the active list.
3. Set a due date/time and verify both the local due time and remaining time appear.
4. Edit the title and due time; verify the updated server-confirmed values are shown.
5. Mark the task complete; verify it leaves active priority ordering and is visually
   distinguished.
6. Close and reopen the browser view; verify the saved task values and status remain.
7. Delete a task; verify it is no longer returned by the list query.

### Ordering and accessibility control

1. Create at least three active tasks.
2. Drag the last task to the top; verify the list and persisted order update together.
3. Use the non-dragging priority control to move another task; verify the same order
   contract is respected.
4. Verify duplicate, missing, or stale IDs cannot produce a partial reorder.

### Widget and time states

1. While the task page loads or a task action is pending, verify the thinking animation
   is active; after completion or failure, verify it stops.
2. Collapse the task view and verify the widget shows active-task count and an overdue
   indicator when applicable.
3. Verify an upcoming countdown changes at least once per minute and switches to
   overdue after its due instant passes.
4. Verify a completed task does not appear as overdue in the collapsed status.

### Failure handling

1. Make the task service unavailable, then attempt a task action.
2. Verify the processing animation stops, the last confirmed list state remains visible,
   and a user-readable error is shown.
3. Restore the service and retry only where the operation can safely be repeated.

## Contract and automated checks

- Validate GraphQL operations against [the schema](./contracts/graphql-schema.graphql).
- Validate REST requests/responses against [the OpenAPI contract](./contracts/task-service.openapi.yaml).
- Verify relational constraints and transaction behavior using the PostgreSQL-backed
  integration test suite.
- Run GUI unit/component tests, Saga lifecycle tests, API unit/contract/integration
  tests, and browser end-to-end tests using the commands documented in the eventual
  root package scripts. PostgreSQL integration tests require a disposable database
  configured through `TEST_DATABASE_URL`.

## Expected outcome

All task operations survive navigation and reload; task order matches the user's most
recent valid order; due-time and widget status match persisted task state; failures do
not display success or leave processing feedback stuck.
