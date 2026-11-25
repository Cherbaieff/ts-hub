# api

REST API for Translation Hub: projects, translation files, keys, values, locales. Part of the [ts-hub](../../README.md) monorepo.

## Stack

- [NestJS 11](https://nestjs.com/) (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`)
- [Prisma 7](https://www.prisma.io/) + `@prisma/adapter-pg` — PostgreSQL via native driver adapter
- `@nestjs/swagger` — OpenAPI schema generation
- `nestjs-pino` — structured logging
- `class-validator` / `class-transformer` — DTO validation
- `zod` — environment config validation
- Jest + Supertest — unit, integration and e2e tests

## Environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```
PORT=4008
DATABASE_URL="postgresql://postgres:postgres@localhost:5435/translation_hub"
```

Integration/e2e tests use a separate `.env.test` (database on port `5436`, see `docker-compose.yml`).

## Database

Postgres runs via Docker Compose (`docker-compose.yml`): main database on port `5435`, test database on `5436`.

```bash
docker compose up -d postgres        # main database
pnpm run db:test:up                  # test database (also spun up automatically by the test scripts)

npx prisma migrate dev --name <name> # create and apply a migration (dev)
npx prisma migrate deploy            # apply existing migrations (prod/CI)
npx prisma generate                  # regenerate the client into generated/prisma
npx prisma studio                    # GUI for browsing data
```

More details in `docs/docker.md` and `docs/prisma-setup.md`; model descriptions in `docs/prisma-models.md`.

## Running

```bash
pnpm install

pnpm run dev          # nest start --watch
pnpm run start        # without watch
pnpm run start:debug  # with debugger + watch
pnpm run build && pnpm run start:prod
```

The API listens on `http://localhost:${PORT}` (`4008` by default).

## Tests

```bash
pnpm run test           # unit tests (*.spec.ts next to the code in src/)
pnpm run test:watch
pnpm run test:cov

pnpm run test:integration  # spins up postgres-test, applies migrations, runs test/jest-integration.json
pnpm run test:e2e          # same, but test/jest-e2e.json
```

Integration and e2e tests spin up `postgres-test` and apply migrations (`db:test:up` + `db:test:migrate`) before running.

## Swagger / OpenAPI

```bash
pnpm run generate:openapi
```

Builds the project and generates `swagger.json` at the root of `apps/api` (`src/generate-swagger.ts`). This schema is the input for client generation in `web` (see the [root README](../../README.md#api-client-generation-orval)). When running locally (`pnpm run dev`/`start`), the Swagger UI is available at `/api/docs`.

## Lint / format

```bash
pnpm run lint
pnpm run format
```
