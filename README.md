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

## Job storage

Set `MONGODB_URI` in `.env` to a MongoDB URI including the recruitment database name.
Run `npm run db:setup` before writing jobs. Repeating setup reapplies the jobs validator
and ensures indexes for recruiter listings and status filters ordered by creation time,
plus an index for application lookups.
It does not rewrite existing documents. The health endpoint runs without MongoDB.

Use `createJobDraft(recruiterId, fields)` in `src/db/jobs.ts` to set the Identity UUID,
DRAFT status and timestamps. MongoDB requires these values on insert. Draft content is
optional. Responsibilities, skills and qualifications default to empty string arrays.
Experience is measured in years and may include decimals.
Use `jobUpdate(fields)` for partial content edits with a server-generated update time.
Applications reference the job ObjectId through `applications.jobId` and remain separate
from the editable job document.

To include the MongoDB integration test, set `TEST_MONGODB_URI` to a local test server
and run `npm test`. The test creates and drops its own randomly named database.
