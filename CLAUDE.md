# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

The digital platform for the All-Ukrainian Sport Bowling Federation (Всеукраїнська федерація спортивного боулінгу, ВФСБ, written **VFSB** in code). The federation runs national ten-pin bowling championships, keeps the official athlete rating and brings regional clubs together. Today almost all of this is manual: registration by phone, lane draws and results on paper, ratings recalculated in Excel weeks late, and an outdated site at [bowling.com.ua](https://bowling.com.ua).

The platform has two parts:

1. **Public website:** a mobile-friendly site with the tournament calendar, live results, ratings, clubs, news and photo galleries. It replaces the current site on the same domain.
2. **Competition management system:** the site's admin area, used for online registration, the lane draw, entering results beside the lanes, and automatic rating calculation. What is saved there appears on the public pages within 5 minutes.

A **mobile app** comes later, after the website and competition system.

## Languages and rendering

| Part | Languages | Rendering |
|---|---|---|
| Public website | Ukrainian (main), English (second) | Server-side rendered (SSR) for SEO and link previews |
| Admin portal and championship management system | Ukrainian only | Client-side only, no SSR |

- Ukrainian is the default language of the public site, and English is the second.
- The admin area has no language switch and no translation layer: write its text directly in Ukrainian.
- Public pages render on the server so that search engines index them and Telegram and Facebook show previews of tournament links.
- The admin area is a single-page app with no SSR. It sits behind a login, needs no SEO, and its result entry has to keep working offline, so it shouldn't depend on a server rendering pages.

## Repository layout

This is a monorepo. The stack and the reasons for it are in [docs/decisions/0001-technology-stack.md](docs/decisions/0001-technology-stack.md).

| Path | What it holds | Stack |
|---|---|---|
| `backend/` | API, business logic (results, totals, rating, lane draw), auth and roles. Package `vfsb` in `src/vfsb/`, migrations in `migrations/` | Python 3.14, FastAPI, SQLAlchemy 2 (async), Alembic, Taskiq, uv |
| `frontend/site/` | Public website, server-side rendered | React Router 8 framework mode |
| `frontend/admin/` | Admin area and competition management, a client-only SPA under `/admin/` | Vite, React, React Router 8 |
| `packages/api-client/` | TypeScript types and client generated from the backend's OpenAPI schema. Don't edit `openapi.json` or `schema.d.ts` by hand: run `vf openapi` | openapi-typescript, openapi-fetch |
| `mobile/` | Mobile app, planned for later | React Native (Expo) |
| `docs/` | Product and domain documentation | Markdown |
| `designs/` | Brand, design tokens and HTML mockups of the website, mobile app and admin. Start at `designs/index.html` | HTML, CSS, SVG |
| `.devcontainer/` | Dev container: Dockerfile, Compose stack (workspace, PostgreSQL 18, Valkey, Caddy), dev Caddyfile | Docker |

npm workspaces start at the repo root (`package.json`), so the future mobile app can share `packages/`. The web frontend and the mobile app both use the same backend API, so keep business rules in the backend and don't duplicate them in clients.

## Development environment and commands

Development happens in the dev container ([docs/decisions/0002-development-workflow.md](docs/decisions/0002-development-workflow.md)). Everything goes through `bin/vf`, a wrapper around the root `justfile`: on the host it runs each recipe inside the `workspace` container, and inside the container it is plain `just`. From the repo root on the host, call it as `bin/vf`.

| Command | Does |
|---|---|
| `vf start` / `vf stop` | Start / stop all containers (host only; closing the VS Code window also stops them). `start` also runs `vf bootstrap` (uv sync, npm ci, migrations, pre-commit install). `vf down` removes the containers and `vf rebuild` rebuilds the image; data stays in volumes |
| `vf dev` | API, worker, site and admin together, all through Caddy at <http://localhost:8080>. Ctrl+C stops the servers, not the containers; `vf dev-stop` stops servers left running without a terminal |
| `vf test [pytest args]` | Backend tests against the `vfsb_test` database |
| `vf test-fe` | Vitest in every JS workspace |
| `vf lint`, `vf fmt`, `vf typecheck` | ruff + Biome; fix and format; ty + tsc |
| `vf check` | Everything CI runs. Run it before saying work is done |
| `vf migrate`, `vf migration "msg"` | Apply migrations; autogenerate one from model changes |
| `vf openapi` | Regenerate `packages/api-client` after changing the API |
| `vf psql`, `vf db-reset`, `vf worker-ping`, `vf audit` | DB shell; recreate the dev DB; worker round trip; vulnerability audit |

- **Routing:** Caddy sends `/api/*` to FastAPI (`:8000`), `/admin*` to the admin's Vite server (`:5174`) and everything else to the site (`:5173`). Every API route lives under `/api`.
- **Settings** come from environment variables (`backend/src/vfsb/config.py`), set for development in `.devcontainer/compose.yaml`. See `backend/.env.example`.
- **Tests** use real PostgreSQL. `backend/tests/conftest.py` rebuilds the test schema from the migrations once per run and rolls back each test.
- **Quality tools:** ruff (with the `S` security rules, instead of bandit) and ty for Python, both pinned exactly; Biome and tsc for TypeScript. pre-commit runs them on every commit, along with gitleaks.
- **Branching:** GitHub flow. Branch from `main` (`feature/…`, `fix/…`, `chore/…`), open a pull request, squash-merge after CI and review. Releases will be tags `vX.Y.Z`.

## Constraints that shape the architecture

These come from [docs/quality.md](docs/quality.md) and cut across the backend and frontend:

- **Offline result entry.** Results are entered on a phone beside the lanes on weak Wi-Fi, and during blackouts and air raid alerts. The admin client must queue saves locally and sync later without losing or duplicating results. Plan the API for idempotent, retry-safe writes.
- **Publish fast.** A saved result must be public within 5 minutes (target 1 minute), and public tables refresh at least every 60 s without a reload. Don't cache public pages longer than that.
- **Integrity in the backend.** Scores are integers 0–300, one result per participant, stage and game. Closed tournaments are locked until reopened with a reason. Rating recalculations are archived as dated snapshots so they can be checked or rolled back.
- **Tests go to the calculations.** Totals, averages, places and the rating carry the risk, so test them, including against real data from past tournaments. There is no coverage percentage target.
- **Migration.** Old `bowling.com.ua` URLs must 301-redirect to the new pages. Develop against a temporary subdomain, because domain and hosting access isn't confirmed.

## Documentation

Read `docs/` before building a feature. Start with [docs/README.md](docs/README.md), which gives the reading order:

- [docs/product.md](docs/product.md): the problem, users and roles, measurable outcomes, what's out of scope
- [docs/domain.md](docs/domain.md): glossary, entities, tournament lifecycle, role permissions
- [docs/requirements.md](docs/requirements.md): requirements, user stories and acceptance criteria
- [docs/rating-rules.md](docs/rating-rules.md): rating and lane draw rules
- [docs/quality.md](docs/quality.md): non-functional targets and Definition of Done
- [docs/open-questions.md](docs/open-questions.md): contradictions and unknowns still to settle

Technology decisions go in `docs/decisions/`, one numbered file per decision.

`docs/` is also an Obsidian vault (config in `docs/.obsidian/`). The files must stay readable on GitHub and without Obsidian:

- Use standard Markdown links with relative paths (`[text](domain.md)`), not `[[wikilinks]]`.
- Put images and other attachments in `docs/attachments/`.
- Don't make content depend on plugins (Dataview queries, Canvas, Excalidraw). Callouts, tables and Mermaid diagrams are fine, because GitHub renders them.
- `docs/` is the source of truth for anything that binds development. Notion keeps the project management material.

The docs were extracted from the [project's Notion workspace](https://app.notion.com/p/3d456919e4cb8143a7e5c35e9da587bc) and translated from Ukrainian. `US-*`, `REQ-*` and `R-*` IDs match Notion and the Trello board. Notion also holds the project management material (budget, schedule, stakeholders, status reports), which doesn't bind development. Two cautions about Notion:

- It began as a course assignment, so people's names are placeholders. Refer to roles, not names.
- Anything Notion describes after 04.12.2026 is simulated. Don't use it.

## Claude Code setup

- `.claude/settings.json`: shared permissions. Common read-only git commands and the `vf` test, lint, typecheck and check recipes run without prompting, and `.env` files are blocked from reading. Personal overrides go in `.claude/settings.local.json`, which git ignores.
- `.claude/agents/domain-reviewer.md`: a subagent that checks code or a design against `docs/`. Run it after work on tournaments, results, ratings, the lane draw, roles or athlete data.
- `.claude/agents/designer.md`: a senior sports product and brand designer. Use it for visual identity, design tokens, typography, page and component designs, and design reviews. It writes its output to `designs/` (see `designs/README.md`). When building the frontend, take colours, type and spacing from `designs/tokens/` rather than hard-coding them.

## Conventions

- **Language:** use English terms in code. Ukrainian UI text follows the glossary in [docs/domain.md](docs/domain.md). Avoid a bare `Stage` in code: use `Tournament` for a championship stage, and `Qualification` or `Final` within an event.
- **Open questions:** where a rule is still listed in [docs/open-questions.md](docs/open-questions.md) (rating ties, final formats, lane draw, who enters results), don't guess. Ask, or make the behaviour easy to change and say so.
- **Personal data:** an athlete's public data is limited to full name, club and results. Birth date and contacts are private, and juniors' data needs particular care.
- **Audit trail:** every correction to a result records who changed it, when, why, and the old and new values.
