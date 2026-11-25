# ts-hub

Monorepo for Translation Hub — a platform for managing translations (keys, values, locales, projects). Built with pnpm workspaces and Turborepo.

## Structure

```
apps/
  api/        NestJS + Prisma + PostgreSQL — REST API, Swagger, migrations
  web/        React + Vite — admin panel, client generated via orval
packages/
  shared/     shared types/utils for api and web
```

See each app's own README for details:

- [apps/api/README.md](./apps/api/README.md)
- [apps/web/README.md](./apps/web/README.md)

## Stack

| | api | web |
| --- | --- | --- |
| Language | TypeScript | TypeScript |
| Framework | NestJS 11 | React 19 + Vite |
| Data | Prisma 7 + PostgreSQL | TanStack Query + axios (orval) |
| Tests | Jest (unit/integration/e2e) | Vitest + Playwright |
| Lint | ESLint | oxlint |

## Requirements

- Node.js `>=22.18.0` (see `.nvmrc`)
- pnpm `10.29.3` (see `packageManager` in `package.json`)
- Docker (for local PostgreSQL)

## Quick start

```bash
pnpm install

# spin up the database and run migrations — see apps/api/README.md
pnpm --filter api run db:test:up

# run api and web together
pnpm dev
```

## Common commands (from repo root)

Run via Turborepo and apply to all apps in the workspace at once (unless `--filter` is given):

```bash
pnpm dev            # dev mode for all apps
pnpm dev:api        # api only
pnpm dev:web        # web only

pnpm build          # build all apps
pnpm lint           # lint all apps

pnpm test           # unit tests for all apps
pnpm test:integration
pnpm test:e2e
```

## API client generation (orval)

`web` gets its types and React Query hooks from `api`'s Swagger schema. The whole pipeline is a single command from the root:

```bash
pnpm generate:api
```

It runs, in order:

1. builds `api` and generates `swagger.json` (`generate:openapi` in `apps/api`);
2. runs `orval` in `web`, which regenerates `apps/web/src/api/generated/**` from that schema.

Run it after any change to `api` controllers/DTOs that should be reflected in `web`'s types.
