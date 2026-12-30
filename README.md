# Recruitment Service

SmartHire's recruitment backend uses the repository pattern from [Common](https://github.com/Team-SmartHire-AI/Common/tree/21b02f8/repo-pattern).
The starter includes Express, TypeScript, dependency injection, request validation, logging and error handling.

## Run locally

Use Node.js 22 or later. The defaults work without an environment file.
Copy `.env.example` to `.env` to override them.

```sh
npm ci
npm run dev
```

Check [service health](http://localhost:3002/health).

## Development

Register dependencies in `src/container.ts` and routes in `src/routes`.
Repository interfaces and implementations live in `src/repositories`.

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Run the compiled server with `npm start`.
