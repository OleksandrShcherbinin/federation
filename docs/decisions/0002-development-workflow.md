# 0002. Development workflow

- **Status:** accepted
- **Date:** 30.11.2026

## Context

Volunteers come and go, so setting up a machine must take one command, and everyone must run the same versions of Python, Node, PostgreSQL and the tools. The Definition of Done ([quality.md](../quality.md)) asks for review through pull requests, passing tests and acceptance on staging before production.

## Decision

### Development environment

- **Dev Containers and VS Code.** `.devcontainer/` holds a Docker Compose stack: `workspace` (where VS Code attaches and the dev servers run), `db` (PostgreSQL 18, databases `vfsb` and `vfsb_test`), `valkey`, and `caddy` at <http://localhost:8080>.
- **Everything is installed in the Dockerfile**, with no devcontainer features, so VS Code and `docker compose` on the host build the same image.
- **The Python venv is at `/opt/venv`**, in a named volume outside the repo, so the container and a host `uv` never overwrite each other.
- **The compose project is named `vfsb`**, so VS Code and the `vf` command share the same containers.

### One command: `vf`

`bin/vf` wraps the root `justfile`. Inside the container it runs `just`. On the host it starts and stops the containers (`vf start`, `vf stop`, `vf code`) and runs every other recipe inside the workspace container. `vf` alone lists the commands. CI and `vf check` run the same checks.

### Branching: GitHub flow with tags

- `main` is always releasable. Work happens on short-lived branches (`feature/…`, `fix/…`, `chore/…`) and reaches `main` by pull request, after CI passes and one review, with a squash merge.
- Once deployment exists, `main` deploys to staging, and tagging an accepted commit `vX.Y.Z` deploys it to production.

We chose this over classic gitflow because release branches and back-merges suit software shipped as numbered versions, not one continuously deployed web app run by a small team. Tags still give versioned releases, including for the future mobile app.

### Checks

- **pre-commit**, installed by `vf start`, runs on each commit: file hygiene, ruff, ty, Biome, gitleaks. Tests stay out of it to keep commits fast.
- **CI** (`.github/workflows/ci.yml`) runs on every pull request and every push to `main`, with four jobs:
  - lint and types (all pre-commit hooks)
  - backend: migrations apply and match the models, pytest against PostgreSQL and Valkey, OpenAPI schema up to date
  - frontend: generated client up to date, typecheck, Vitest, build
  - dependency audit
- **Dependabot** opens one grouped pull request per ecosystem each week.

## Consequences

- A new volunteer needs Docker, VS Code with the Dev Containers extension, and the repo. `vf start` or "Reopen in Container" does the rest. Closing the VS Code window, or `vf stop` in a host terminal, stops everything at the end of the day. The containers have no access to Docker, so they can't stop themselves.
- React Native development will run on the host, because it needs a phone or an emulator.
- Branch protection on `main` has to be set in the GitHub settings: require a pull request, one approval, and the four CI checks.
- Committing from a host terminal runs the pre-commit hooks on the host, so the host needs `pre-commit` (`uv tool install pre-commit`). Committing from VS Code in the container needs nothing extra.

## Next steps

Production images and deployment to a staging subdomain, nightly off-site database backups, error monitoring, and end-to-end tests with Playwright.
