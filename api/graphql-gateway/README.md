# GraphQL Gateway

The GraphQL gateway serves the GUI-facing task schema and delegates task operations to
the private REST task service. Resolvers do not connect to PostgreSQL.

Copy `../../api/config/examples/graphql-gateway.env.example` to `.env` in this
workspace directory and configure `TASK_SERVICE_URL`, `PORT`, `GUI_ORIGINS`, and
`REQUEST_TIMEOUT_MS`. Values are validated at startup.

From the repository root:

```sh
npm run dev --workspace @jarvis/graphql-gateway
npm run build --workspace @jarvis/graphql-gateway
npm run typecheck --workspace @jarvis/graphql-gateway
npm run test --workspace @jarvis/graphql-gateway
```

Readiness is available at `/health/ready`; the task API schema is served at `/graphql`.
