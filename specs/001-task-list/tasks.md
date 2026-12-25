# Tasks: Jarvis Task List Controls

**Input**: Design documents from `/specs/001-task-list/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)

**Organization**: Tasks are grouped by user story. Contract and integration tests are included because the constitution requires them for changed application and service boundaries.

## Phase 1: Setup

**Purpose**: Create the separate GUI/API applications and shared development workflow.

- [X] T001 Create the npm workspace root in `package.json` with `gui`, `api/graphql-gateway`, and `api/task-service` workspaces and scripts for build, lint, typecheck, and tests.
- [X] T002 [P] Add TypeScript, ESLint, and Prettier configuration files at `tsconfig.base.json`, `eslint.config.js`, and `.prettierrc.json`, and add package-level TypeScript configurations in `gui/tsconfig.json`, `api/graphql-gateway/tsconfig.json`, and `api/task-service/tsconfig.json`.
- [X] T003 [P] Create the planned application source and test directory structure under `gui/src/`, `gui/tests/`, `api/graphql-gateway/src/`, `api/graphql-gateway/tests/`, `api/task-service/src/`, and `api/task-service/tests/`.

## Phase 2: Foundational

**Purpose**: Establish external configuration, service boundaries, database tooling, and operational behavior required by every story.

- [X] T004 Implement startup-validated GUI public runtime configuration in `gui/src/config/index.ts` and `gui/public/runtime-config.json`; allow only non-secret GraphQL URL settings in browser-delivered configuration.
- [X] T005 Implement validated server configuration in `api/graphql-gateway/src/config/index.ts` and `api/task-service/src/config/index.ts` for service URLs, ports, CORS origins, timeouts, PostgreSQL connection settings, and pool limits; fail startup with an actionable diagnostic for missing or invalid required values.
- [X] T006 Implement structured boundary errors, request logging, and readiness endpoints in `api/graphql-gateway/src/observability/errors.ts`, `api/graphql-gateway/src/observability/request-logger.ts`, `api/graphql-gateway/src/http/health-router.ts`, `api/task-service/src/observability/errors.ts`, `api/task-service/src/observability/request-logger.ts`, and `api/task-service/src/http/health-router.ts`.
- [X] T007 Configure the PostgreSQL connection, migration runner, and persistence test database setup in `api/task-service/src/persistence/database.ts`, `api/task-service/src/persistence/migration-runner.ts`, and `api/task-service/tests/integration/database-setup.ts`.
- [X] T008 Implement the GraphQL-to-REST task-service adapter and typed transport error mapping in `api/graphql-gateway/src/services/task-service-client.ts`; keep GraphQL resolvers independent of PostgreSQL.

## Phase 3: User Story 1 - Manage Tasks in the Expanded Jarvis View (Priority: P1)

**Goal**: Open and close the in-page task view and create, edit, complete, and delete persisted tasks with clear loading, empty, and failure states.

**Independent Test**: Open the circular widget, create a titled task, edit it, complete it, and delete it. Collapse and reopen the view and verify the remaining server-confirmed task details and completion state.

### Implementation

- [X] T009 [US1] Implement the Task persistence model, PostgreSQL table migration, and repository in `api/task-service/src/domain/task.ts`, `api/task-service/src/persistence/migrations/001_create_tasks.sql`, and `api/task-service/src/persistence/task-repository.ts`; use `data-model.md` as the canonical source for `Task.id`, `Task.title`, `Task.status`, `Task.dueAt`, `Task.priorityPosition`, `Task.createdAt`, `Task.updatedAt`, and `Task.completedAt`.
- [X] T010 [US1] Implement task create, list, update, completion, and delete application services and REST handlers in `api/task-service/src/application/task-service.ts` and `api/task-service/src/http/tasks-router.ts`; validate non-empty trimmed titles and return canonical task representations.
- [X] T011 [US1] Implement the task GraphQL schema, resolver, and application-service delegation for list, create, update, completion, and delete in `api/graphql-gateway/src/schema/tasks.graphql`, `api/graphql-gateway/src/resolvers/tasks-resolver.ts`, and `api/graphql-gateway/src/services/tasks-service.ts`, following `contracts/graphql-schema.graphql` and `contracts/task-service.openapi.yaml`.
- [X] T012 [US1] Implement typed task state, request lifecycle, and failure recovery in `gui/src/features/tasks/tasks-slice.ts` and `gui/src/features/tasks/tasks-saga.ts`; follow `data-model.md` for `Request and Error State.status`, `Request and Error State.error`, and `Request and Error State.lastConfirmedTasks`, retaining confirmed state and showing a user-readable error after failure.
- [X] T013 [US1] Implement the circular Jarvis widget and in-place expanded/collapsed view toggle in `gui/src/features/jarvis/JarvisWidget.tsx` and `gui/src/features/jarvis/jarvis-slice.ts`; follow `data-model.md` for `Jarvis Widget State.viewMode`, `Jarvis Widget State.processing`, `Jarvis Widget State.activeTaskCount`, and `Jarvis Widget State.hasOverdueTasks`.
- [X] T014 [US1] Implement the task list, empty state, create/edit title and due-time controls, completion state, and delete confirmation in `gui/src/features/tasks/TaskView.tsx`, `gui/src/features/tasks/TaskList.tsx`, and `gui/src/features/tasks/TaskForm.tsx`.
- [X] T015 [P] [US1] Add GraphQL contract tests for task queries and mutations in `api/graphql-gateway/tests/contract/tasks.test.ts` and REST contract tests for task CRUD responses and validation in `api/task-service/tests/contract/tasks.test.ts`, validating against `contracts/graphql-schema.graphql` and `contracts/task-service.openapi.yaml`.
- [X] T016 [US1] Add PostgreSQL-backed task lifecycle and GraphQL-to-REST integration tests in `api/task-service/tests/integration/task-lifecycle.test.ts` and `api/graphql-gateway/tests/integration/tasks.test.ts`, covering persistence, completion transitions, and returned service errors.
- [X] T017 [US1] Add GUI component and Saga tests in `gui/tests/component/TaskView.test.tsx` and `gui/tests/unit/tasks-saga.test.ts` for widget toggling, task actions, loading animation, empty state, and failed-action recovery.

## Phase 4: User Story 2 - Set Task Priority by Reordering (Priority: P1)

**Goal**: Reorder active tasks in a vertical, highest-priority-first list by dragging or by a touch-accessible non-dragging control, and persist the complete order atomically.

**Independent Test**: With at least three active tasks, move the last task to the top using drag and move another task using the non-dragging control. Reopen the view and verify the order; submit stale or incomplete ordering data and verify no partial update occurs.

### Implementation

- [X] T018 [US2] Implement atomic active-task ordering in `api/task-service/src/application/task-service.ts` and `api/task-service/src/persistence/task-repository.ts`; validate that submitted IDs contain every active task exactly once, assign contiguous zero-based positions, and reject invalid or stale orders without partial updates.
- [X] T019 [US2] Implement the GraphQL reorder mutation and REST order endpoint in `api/graphql-gateway/src/schema/tasks.graphql`, `api/graphql-gateway/src/resolvers/tasks-resolver.ts`, and `api/task-service/src/http/tasks-router.ts`, following `contracts/graphql-schema.graphql` and `contracts/task-service.openapi.yaml`.
- [X] T020 [US2] Implement draggable active task rows and non-dragging move-up/move-down controls in `gui/src/features/tasks/TaskList.tsx` and `gui/src/features/tasks/TaskCard.tsx`; persist the complete order through the Saga and restore the last confirmed order if the request fails.
- [X] T021 [P] [US2] Add REST and GraphQL contract tests for successful reorder and duplicate, missing, non-active, or stale IDs in `api/task-service/tests/contract/tasks.test.ts` and `api/graphql-gateway/tests/contract/tasks.test.ts`.
- [X] T022 [US2] Add transactional reorder integration tests in `api/task-service/tests/integration/task-order.test.ts` and GUI interaction tests for drag and non-drag controls in `gui/tests/component/TaskOrder.test.tsx`.

## Phase 5: User Story 3 - Track Time Remaining (Priority: P1)

**Goal**: Set or clear a task due date/time and show a correct local due time, countdown, or overdue duration without changing task priority or completion state.

**Independent Test**: Set future and past due times, verify the displayed countdown and overdue duration, clear a due time and verify the unscheduled state, then complete an overdue task and verify it is no longer presented as actively overdue.

### Implementation

- [X] T023 [US3] Implement task due-time input validation and RFC 3339 offset handling in `api/task-service/src/domain/task.ts` and `api/task-service/src/http/tasks-router.ts`; keep `Task.dueAt` nullable and calculate overdue status from the current instant without changing task status or priority.
- [X] T024 [US3] Implement local date/time entry, editing, and clearing in `gui/src/features/tasks/TaskForm.tsx`; submit absolute RFC 3339 timestamps with offsets and preserve the selected local time when displaying the saved due time.
- [X] T025 [US3] Implement future countdown, overdue duration, unscheduled presentation, and at-least-once-per-minute refresh in `gui/src/features/tasks/TaskCard.tsx` and `gui/src/features/tasks/task-time.ts`; completed tasks must not be presented as active overdue tasks.
- [X] T026 [US3] Implement collapsed-widget active-task count and active-overdue indication in `gui/src/features/jarvis/JarvisWidget.tsx` and `gui/src/features/jarvis/jarvis-slice.ts`; derive both from active tasks and omit the overdue cue when no active task is overdue.
- [X] T027 [US3] Add due-time contract and persistence integration tests in `api/task-service/tests/contract/tasks.test.ts` and `api/task-service/tests/integration/task-due-time.test.ts` for offset timestamps, clearing, past times, and completion precedence.
- [X] T028 [US3] Add due-time and widget-state tests in `gui/tests/component/TaskTime.test.tsx` and `gui/tests/component/JarvisWidget.test.tsx`, including countdown refresh, immediate overdue transition, unscheduled display, collapsed count, and overdue indication.

## Phase 6: Polish and Cross-Cutting Concerns

**Purpose**: Verify responsive usability, end-to-end behavior, and operational documentation across the completed stories.

- [X] T029 Implement responsive layouts and touch targets for the task view, task controls, and Jarvis widget in `gui/src/features/tasks/TaskView.tsx`, `gui/src/features/tasks/TaskCard.tsx`, and `gui/src/features/jarvis/JarvisWidget.tsx`; support 320 CSS-pixel viewports without horizontal scrolling for primary content or controls and without hover-dependent actions.
- [X] T030 Add browser end-to-end scenarios for task lifecycle, ordering, due-time states, failure handling, and widget behavior at 320 CSS pixels and a common phone-width viewport in `gui/tests/e2e/task-list.spec.ts`; include checks for the one-second common-operation goal and a repeatable usability protocol for SC-001, SC-002, and SC-007 in `gui/tests/e2e/usability-check.md`.
- [X] T031 Document runtime configuration, migration, startup, and validation commands in `README.md`, `gui/README.md`, `api/graphql-gateway/README.md`, and `api/task-service/README.md`; include only non-secret values in `gui/public/runtime-config.example.json`, `api/config/examples/graphql-gateway.env.example`, and `api/config/examples/task-service.env.example`.
- [ ] T032 Run the validation scenarios in `specs/001-task-list/quickstart.md` and all required contract, integration, responsive, and browser-level checks; record the commands and outcomes in the pull request description.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; establishes workspace structure and development tooling.
- **Foundational (Phase 2)**: Depends on Setup and blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational and establishes the shared task lifecycle and user interface.
- **User Story 2 (Phase 4)**: Depends on User Story 1's task model, persistence, GraphQL boundary, and task-list UI.
- **User Story 3 (Phase 5)**: Depends on User Story 1's task lifecycle and widget state; its due-time presentation builds on the shared task UI.
- **Polish (Phase 6)**: Depends on all selected stories.

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational; no other story dependency.
- **US2 (P1)**: Starts after US1 because it extends the persisted task order, GraphQL task operations, and active task list.
- **US3 (P1)**: Starts after US1 because it extends the task due-time input, persisted task state, and widget status.

### Parallel Opportunities

- T002 and T003 can run in parallel after the workspace definition in T001.
- In Phase 2, T004 and T005 can run in parallel; T006 and T007 may also proceed independently after the application directories exist.
- In US1, T015 and T017 can be developed alongside separate service/UI implementation tasks once their relevant contracts and state interfaces are agreed; T016 follows the service and gateway operations.
- In US2, T021 and T022 can be split by API boundary after the reorder contract is implemented; GUI task T020 can proceed in parallel with API implementation once the mutation shape is fixed.
- In US3, T024 and T023 can proceed in parallel against the documented DateTime contract; T028 can begin alongside backend test work after the expected UI states are agreed.

### Parallel Execution Examples

#### User Story 1

After the GraphQL and REST contracts are agreed, separate contributors can implement the task API and GUI independently:

```text
Contributor A: T009-T011 (task persistence, REST operations, and GraphQL delegation)
Contributor B: T012-T014 (GUI state, Jarvis widget, and task controls)
Contributor C: T015 and T017 (API contract tests and GUI component/Saga tests)
```

#### User Story 2

Once the reorder mutation shape is fixed, backend ordering and GUI controls can be developed against the same contract:

```text
Contributor A: T018-T019 (atomic service ordering and API operation)
Contributor B: T020 (drag and non-drag task controls)
Contributor C: T021 (REST and GraphQL contract tests)
```

#### User Story 3

With the DateTime contract fixed, time input and server validation are separate workstreams:

```text
Contributor A: T023 (server-side due-time validation)
Contributor B: T024-T026 (GUI due-time controls, countdown, and widget status)
Contributor C: T027-T028 (due-time contract, persistence, and GUI tests)
```

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Setup and Foundational phases.
2. Complete US1, including task persistence, GraphQL-to-REST operations, GUI state, widget behavior, and required contract/integration coverage.
3. Independently validate create, edit, complete, delete, collapse/reopen persistence, loading, and failure handling before continuing.

### Incremental Delivery

1. Add US2 and verify both drag and non-drag ordering with atomic server persistence.
2. Add US3 and verify due-time input, countdown, overdue state, and collapsed-widget status.
3. Complete responsive and browser-level validation, then run the documented quickstart checks.
