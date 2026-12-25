# Implementation Plan: Jarvis Task List Controls

**Branch**: `001-task-list` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-task-list/spec.md`

## Summary

Build the initial Jarvis task-management experience around a circular status widget
that opens and closes a full in-page task view. The expanded view keeps the compact
widget visible and presents active tasks in a draggable vertical priority list with
manual editing, completion, optional due times, and visible countdown/overdue states.

The GUI uses React, TypeScript, Redux Toolkit, and Redux-Saga. It communicates with a
GraphQL API boundary; thin GraphQL resolvers delegate task operations to an internal
REST task service. The task service owns PostgreSQL persistence and migrations.
Configuration is validated at each application boundary and supplied per environment,
with public GUI runtime configuration separated from server secrets.

## Technical Context

**Language/Version**: TypeScript; current supported Node.js LTS for API and build tooling
(versions pinned during implementation)

**Primary Dependencies**: React; Redux Toolkit; Redux-Saga; typed GraphQL client and
generated operation types; GraphQL server; REST task service; PostgreSQL driver and
migration runner

**Storage**: PostgreSQL, owned exclusively by the REST task service

**Testing**: Vitest and React Testing Library for GUI unit/component tests; Saga tests
for request lifecycles and cancellation; GraphQL and REST contract tests; API integration
tests against PostgreSQL; browser-level end-to-end tests for primary user journeys

**Target Platform**: Modern mobile and desktop browsers for the GUI, including viewport
widths down to 320 CSS pixels; independently runnable Node.js API services

**Project Type**: Web application with separate `gui/` and `api/` applications; the API
contains a GraphQL client-facing boundary and a REST task service

**Performance Goals**: Visible task countdowns refresh at least once per minute. Under
the single-user MVP operating conditions, measure create, edit, completion, delete, and
reorder from user action to stable server-confirmed UI state over 20 repetitions in a
warmed production browser; the median for task operations must be under one second.
Measure widget open/close separately and require each toggle to complete within one
second. Record p95 as diagnostic, not as a pass gate; exclude animation duration.

**Constraints**: GUI and API remain decoupled and communicate through documented
contracts. GraphQL resolvers do not access PostgreSQL directly. The task service is the
sole owner of task persistence. Runtime settings are external to source code; secrets
never appear in GUI configuration. The initial feature is a single-user task list and
does not add agent execution, reminders, or cross-device synchronization. Every GUI page
and interaction must remain usable on mobile, with touch support that does not depend on
hover and no horizontal page scrolling for primary content or controls.

**Scale/Scope**: Single-user MVP with a modest personal task list; no multi-tenant
authorization or horizontal-scaling requirement is introduced by this feature.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / constraint | Plan alignment |
|---|---|
| Root-agent orchestration | This slice delivers task management only; it does not add orchestration behavior or create implicit agent dependencies. |
| Decoupled GUI and API | `gui/` and `api/` remain independent applications communicating only through the versioned GraphQL contract. |
| Autonomous API services | GraphQL boundary and task service have distinct responsibilities and communicate over documented REST operations. |
| Explicit architectural boundaries | GUI state, GraphQL resolvers, application task rules, REST transport, persistence, and configuration are separated. |
| Contract-based quality | GraphQL and REST contracts are explicit and will have contract tests; database-backed behavior will have integration tests. |
| Responsive GUI | The task experience will support viewport widths down to 320 CSS pixels, touch interactions, and primary content without horizontal page scrolling. |

**Gate result**: PASS. No constitution violations or unexplained boundary exceptions.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-list/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── graphql-schema.graphql
    └── task-service.openapi.yaml
```

### Source Code (repository root)

```text
gui/
├── src/
│   ├── app/                 # Store, root saga, routing and app shell
│   ├── features/tasks/      # Task slice, sagas, selectors, and task view
│   ├── features/jarvis/     # Circular widget and view-toggle/status behavior
│   ├── shared/              # Reusable UI, GraphQL client, generated types
│   └── config/              # Public runtime-config loading and validation
├── public/
│   └── runtime-config.json  # Public, non-secret deploy-time GUI settings
└── tests/
    ├── unit/
    ├── component/
    └── e2e/

api/
├── graphql-gateway/
│   ├── src/
│   │   ├── schema/
│   │   ├── resolvers/
│   │   ├── services/        # Application-level orchestration and REST adapter
│   │   ├── http/            # GraphQL HTTP endpoint and readiness route
│   │   ├── observability/   # Structured request and GraphQL error diagnostics
│   │   └── config/
│   └── tests/
│       ├── unit/
│       ├── contract/
│       └── integration/
├── task-service/
│   ├── src/
│   │   ├── domain/
│   │   ├── application/
│   │   ├── http/            # REST endpoints and DTO mapping
│   │   ├── persistence/     # PostgreSQL repositories and migrations
│   │   ├── observability/   # Structured request and persistence error diagnostics
│   │   └── config/
│   └── tests/
│       ├── unit/
│       ├── contract/
│       └── integration/
└── config/
    └── examples/            # Non-secret environment examples and documentation
```

**Structure Decision**: Keep the React application in `gui/` and backend components
under `api/`, consistent with the constitution. The GraphQL gateway is the GUI-facing
contract boundary. A separately owned REST task service contains task rules and is the
only service allowed to access the task schema in PostgreSQL. This is the smallest
service split that honors the requested GraphQL-over-REST layering while avoiding a
shared database implementation boundary.

## Design Decisions

- Redux reducers remain pure; typed Redux actions describe requests and outcomes, while
  sagas own asynchronous GraphQL work, cancellation, and request lifecycle handling.
- Task state is normalized in the GUI; generated GraphQL operation types are mapped to
  application state at the client boundary.
- GraphQL operations model task-list use cases rather than copying database rows or REST
  DTOs. Resolvers remain thin and delegate to application services.
- REST service validation and persistence rules are authoritative. The task service
  applies task operations transactionally and returns canonical task representations.
- Task order is explicit, stored as an integer position among active tasks, and updated
  atomically after validating the requested active-task order.
- Runtime service settings use validated environment configuration. The GUI obtains only
  public, non-secret runtime settings; server credentials remain private to API services.
- Database schema changes use ordered, reviewed migrations; constraints enforce
  persistent invariants.
- Task-operation failures stop the widget's processing animation, preserve the last
  confirmed task state, and present a user-readable error with a retry path where safe.
- The responsive layout adapts the expanded task view and task controls to narrow
  viewports; task reordering and all primary actions remain operable by touch without
  relying on hover. Responsive browser coverage includes the minimum 320 CSS-pixel width.

## Complexity Tracking

No constitution violations identified. The GraphQL gateway and REST task service are
separate because the requested protocol layering requires distinct client and service
contracts; no additional microservices are introduced.
