# Jarvis

Jarvis is a decoupled task-control application with a React GUI and TypeScript API
services. The GUI uses Redux Toolkit and Redux-Saga, sends GraphQL operations to the
gateway, and never connects directly to PostgreSQL. The GraphQL gateway delegates to
the private REST task service, which exclusively owns task persistence.

## Prerequisites

- Node.js 20 or newer and npm.
- PostgreSQL 15 or newer for persistent task storage.
- A local PostgreSQL role and database matching `api/config/examples/task-service.env.example`.

## Local development

1. Install dependencies with `npm install`.
2. Copy `api/config/examples/task-service.env.example` to `api/task-service/.env` and
   `api/config/examples/graphql-gateway.env.example` to `api/graphql-gateway/.env`.
   Adjust values for the local PostgreSQL role/database as required; do not commit
   local environment files or secrets.
3. Apply the task schema:

   ```sh
   npm run migrate --workspace @jarvis/task-service
   ```

4. In separate terminals, run:

   ```sh
   npm run dev --workspace @jarvis/task-service
   npm run dev --workspace @jarvis/graphql-gateway
   npm run dev --workspace @jarvis/gui
   ```

   The GUI reads the public GraphQL URL from `gui/public/runtime-config.json`. Vite
   proxies `/graphql` to the local gateway.

## Validation

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Install Playwright's Chromium browser once before the end-to-end check:

```sh
npx playwright install chromium
```

PostgreSQL integration tests run only when `TEST_DATABASE_URL` points to a dedicated,
disposable test database. The integration setup migrates and clears its `tasks` table;
never point it at a development or production database.

See [the feature quickstart](./specs/001-task-list/quickstart.md) and each application's
README for configuration and validation details.
