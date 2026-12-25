# Jarvis GUI

The GUI is a React and TypeScript single-page app with Redux Toolkit state and
Redux-Saga request workflows. It communicates only with the GraphQL gateway.

The browser reads `public/runtime-config.json` at startup. Configure `graphqlUrl` as a
same-origin `/graphql` path or an HTTP(S) gateway URL. This file is public: never place
API keys, database credentials, or other secrets in it.

From the repository root:

```sh
npm run dev --workspace @jarvis/gui
npm run build --workspace @jarvis/gui
npm run typecheck --workspace @jarvis/gui
npm run test --workspace @jarvis/gui
npm run test:e2e --workspace @jarvis/gui
```

Use a current desktop or mobile browser. The layout and touch controls support
viewports down to 320 CSS pixels.
