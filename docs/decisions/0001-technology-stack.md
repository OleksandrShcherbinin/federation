# 0001. Technology stack

- **Status:** accepted
- **Date:** 30.11.2026

## Context

The platform has a public website that must be indexed and previewed in Telegram and Facebook, an admin area whose result entry must work offline beside the lanes, and a mobile app later. Volunteers build and run it, so the stack should be mainstream, cheap to host and simple to operate ([quality.md](../quality.md)). Business rules (totals, places, rating, lane draw) must live in one place, the backend, because the web and mobile clients both use them.

## Decision

| Area | Choice |
|---|---|
| Repository | One monorepo: `backend/`, `frontend/site`, `frontend/admin`, `packages/*` (shared JS), `mobile/` later. npm workspaces at the repo root, so the mobile app can later share `packages/`. No Turborepo or Nx until JS builds get slow |
| Backend | Python 3.14, FastAPI, Pydantic, SQLAlchemy 2 (async, asyncpg), Alembic, managed by uv |
| Background jobs | Taskiq with the taskiq-redis stream broker on Valkey. Stream messages are acknowledged after the task finishes, so a worker crash doesn't lose a task |
| Database | PostgreSQL 18. Tests run against PostgreSQL too, never SQLite |
| Public site | React Router 8 in framework mode with server-side rendering: loaders fetch from the API on the server, `meta` exports give link previews |
| Admin | A separate Vite + React + React Router 8 single-page app under `/admin/`, Ukrainian only, built to static files. It doesn't depend on a rendering server, which the offline result entry needs |
| API types | `packages/api-client`: TypeScript types generated from FastAPI's OpenAPI schema (openapi-typescript, openapi-fetch). CI fails if they are stale |
| Mobile | React Native with Expo, later |
| Web server | Caddy: automatic HTTPS, serves the admin's static files, proxies `/api` and the site. The same routing runs in development |
| Python quality | ruff (lint and format, including the `S` security rules that reimplement bandit), ty (types, pinned exactly while it is beta), pytest |
| JS quality | Biome (lint and format), tsc, Vitest |
| Security checks | ruff `S` rules, gitleaks in pre-commit, `uv audit` and `npm audit` in CI, Dependabot |

## Consequences

- One generated client keeps the web and mobile apps in step with the API, and makes "rules stay in the backend" the easy path.
- Two frontend apps mean two builds, but the public site never ships admin code, and the admin can be cached for offline use without a server.
- FastAPI brings no admin, auth or ORM of its own. We assemble SQLAlchemy and Alembic, and build authentication and roles ourselves.
- Taskiq is still 0.x with a small maintainer team. If it becomes a problem, a PostgreSQL-backed queue is the fallback, and it would remove Valkey.
- ty is beta and its diagnostics can change between versions, so it is pinned and upgraded on purpose. Pyright is the fallback.
- Versions to revisit before launch: Python 3.15 (out on 9 Oct 2026), PostgreSQL 19 (out on 19 Nov 2026) and TypeScript 7 (React Router's template still uses 5.9; we use 6.0).
- Settles nothing in [open question 8](../open-questions.md#8-build-or-adopt) beyond the stack to build on, if building is the answer.

## Not decided yet

Authentication and sessions, the i18n library for the public site, how offline entry queues and syncs, photo storage, production hosting and deploy, backups and error monitoring.
