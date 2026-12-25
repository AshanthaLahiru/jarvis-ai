# Research: Jarvis Task List Controls

## Decisions

### React state and asynchronous task actions

- **Decision**: Use TypeScript with Redux Toolkit for store and feature slices, retaining
  Redux-Saga for asynchronous task workflows.
- **Rationale**: This keeps state transitions in pure reducers and makes asynchronous
  sequencing, cancellation, and request lifecycle behavior explicit. Use typed action
  payloads, normalized task entities, and request/loading/error metadata rather than
  retaining raw GraphQL responses as application state.
- **Alternatives considered**: Redux Toolkit `createAsyncThunk` is simpler for isolated
  requests, but does not align with the requested Saga framework. Avoid untyped action
  payloads and broad cancellation/retry behavior for mutations.
- **Operational guidance**: Use latest-wins semantics only for replaceable reads;
  prevent duplicate create/delete submissions and avoid retrying a mutation unless it
  is known safe or protected by an idempotency key.
- **Sources**:
  - [Redux Style Guide](https://redux.js.org/style-guide/)
  - [Redux-Saga Declarative Effects](https://redux-saga.js.org/docs/basics/DeclarativeEffects/)
  - [Redux-Saga Task Cancellation](https://redux-saga.js.org/docs/advanced/TaskCancellation/)

### GraphQL boundary and task-service delegation

- **Decision**: Expose task-list queries and mutations through a GraphQL schema. Keep
  resolvers thin and delegate business rules to application services, which call the
  REST task service through a typed adapter.
- **Rationale**: A client-oriented GraphQL schema decouples UI needs from storage and
  service DTOs. Central application rules prevent GraphQL and REST entry points from
  diverging. GraphQL and REST contracts remain independently reviewable.
- **Alternatives considered**: Direct PostgreSQL access in resolvers is rejected because
  it bypasses the required REST boundary and couples UI schema to storage. Direct
  pass-through to REST without application mapping risks exposing transport details.
- **Security/performance guidance**: Authenticate requests before GraphQL execution;
  keep authorization and ownership enforcement in the application/service boundary.
  Apply per-request batching for repeated object lookups if relationships create
  N+1 requests. Do not introduce multi-user authorization in this single-user feature.
- **Sources**:
  - [GraphQL: Thinking in Graphs](https://graphql.org/learn/thinking-in-graphs/#business-logic-layer)
  - [GraphQL Authorization](https://graphql.org/learn/authorization/)
  - [GraphQL HTTP Serving](https://graphql.org/learn/serving-over-http/)
  - [Apollo Server Resolvers](https://www.apollographql.com/docs/apollo-server/data/resolvers/)

### REST task service

- **Decision**: Keep the task REST API private to the backend deployment and use it as
  the task service's explicit application boundary behind GraphQL.
- **Rationale**: This honors the requested GraphQL-facing GUI and REST-backed API without
  creating two public products or leaking REST DTOs into the client.
- **Alternatives considered**: A public REST API in addition to GraphQL adds separate
  versioning and compatibility obligations and is not required by the feature.
- **Guidance**: Use stable resource operations, explicit DTOs, request timeouts, bounded
  retries for safe requests, and clear error mapping. Do not retry unsafe mutations
  without idempotency support. Return the canonical updated entity from mutations.
- **Sources**:
  - [Microsoft REST API Design Best Practices](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)
  - [GraphQL HTTP Serving](https://graphql.org/learn/serving-over-http/)
  - [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)

### PostgreSQL ownership and evolution

- **Decision**: The REST task service alone owns task tables and writes. Use database
  keys and constraints for invariants, and ordered reviewed migrations for schema
  changes.
- **Rationale**: Single-writer ownership avoids cross-service schema coupling; database
  constraints remain effective even if application validation regresses.
- **Alternatives considered**: Shared database access from the GraphQL gateway is
  rejected because it violates service ownership. Ad hoc schema changes are rejected
  because they cannot be consistently reproduced across environments.
- **Guidance**: Apply task-order updates transactionally. Use additive migration steps
  where deployment compatibility requires it. Keep public IDs opaque and independent
  from internal row representations.
- **Sources**:
  - [PostgreSQL Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
  - [PostgreSQL ALTER TABLE](https://www.postgresql.org/docs/current/ddl-alter.html)
  - [Evolutionary Database Design](https://martinfowler.com/articles/evodb.html)
  - [Flyway Migration Concepts](https://documentation.red-gate.com/flyway/migrations-1002209137.html)

### Environment configuration and secrets

- **Decision**: Keep application settings outside source code and validate them at
  startup. Supply GUI public settings as deploy-time runtime configuration; keep API
  secrets exclusively in the server environment or a secret manager.
- **Rationale**: The same application build can be deployed with different settings
  without source edits, while sensitive credentials never enter browser-delivered
  assets.
- **Alternatives considered**: Environment-specific source constants and secret values
  in GUI build configuration are rejected. A local `.env` file is acceptable only for
  development and must not be treated as production secret storage.
- **Settings include**: Service URLs, ports, CORS origins, request timeouts, PostgreSQL
  connection settings, and pool limits. Invalid or missing required server values fail
  startup with an actionable diagnostic.
- **Sources**:
  - [Twelve-Factor App: Config](https://12factor.net/config)
  - [Kubernetes ConfigMaps](https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/)
  - [Kubernetes Secrets](https://kubernetes.io/docs/concepts/configuration/secret/)
  - [Kubernetes Secret Good Practices](https://kubernetes.io/docs/concepts/security/secrets-good-practices/)

### Responsive GUI behavior

- **Decision**: Treat mobile as a supported GUI target from the first release, down to
  320 CSS pixels wide. Layouts must reflow primary content without horizontal page
  scrolling; primary interactions must support touch and cannot require hover.
- **Rationale**: The project constitution makes mobile usability a rule for every GUI
  page and interactive flow. The task feature relies on drag ordering, so its UI must
  also expose an equivalent non-dragging priority control on touch devices.
- **Alternatives considered**: Desktop-only behavior and a mobile feature subset are
  rejected because they conflict with the repository-wide responsive GUI principle
  and the task feature's non-dragging priority requirement.
- **Validation guidance**: Include a narrow viewport at 320 CSS pixels and a common
  phone-width viewport in responsive UI review and browser-level coverage; check task
  creation, completion, due-time editing, reordering alternative, and widget toggle.

## Resolved Planning Unknowns

- **API runtime**: TypeScript on Node.js, selected to align with the React/TypeScript
  client and support typed API contracts.
- **Exact framework/library versions**: Pin currently supported stable releases during
  implementation rather than freezing version numbers in this feature design.
- **Operation failure behavior**: Stop the processing state, retain last confirmed
  state, and show an actionable user-readable error; retry only operations safe to retry.
- **Scale**: Single-user MVP, as stated in the feature assumptions; no multi-tenant or
  distributed scaling target is introduced.
- **Responsive target**: Mobile and desktop GUI, minimum viewport width 320 CSS pixels,
  as required by the constitution.
