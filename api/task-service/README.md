# REST Task Service

The REST task service owns task validation, ordering, persistence, PostgreSQL
migrations, and the private REST contract. No other component writes its task tables.

Copy `../../api/config/examples/task-service.env.example` to `.env` in this workspace
directory and configure `DATABASE_URL`, `PORT`, `DATABASE_POOL_MAX`, and
`REQUEST_TIMEOUT_MS`. Values are validated at startup.

From the repository root:

```sh
npm run migrate --workspace @jarvis/task-service
npm run dev --workspace @jarvis/task-service
npm run build --workspace @jarvis/task-service
npm run typecheck --workspace @jarvis/task-service
npm run test --workspace @jarvis/task-service
```

Set `TEST_DATABASE_URL` to a dedicated disposable database before running PostgreSQL
integration tests. Tests migrate and clear the task table in that database.
Readiness is available at `/health/ready`; task operations are under `/api/v1/tasks`.
