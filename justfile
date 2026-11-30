# Commands for the VFSB monorepo. Run them as `vf <recipe>` from anywhere: on
# the host, bin/vf runs them inside the dev container. `vf` alone lists them.

set shell := ["bash", "-euo", "pipefail", "-c"]
set positional-arguments

[private]
default:
    @just --list --unsorted

# Install dependencies, apply migrations and set up git hooks (safe to re-run)
[group('setup')]
bootstrap:
    cd backend && uv sync --locked
    if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then npm ci --no-audit --no-fund; fi
    cd backend && alembic upgrade head
    pre-commit install --install-hooks

# Run the API, worker, public site and admin together. Ctrl+C stops the servers; `vf stop` stops the containers
[group('run')]
dev:
    honcho --procfile Procfile.dev start

# Stop dev servers left running, for example after a terminal was closed
[group('run')]
dev-stop:
    pkill --signal TERM --full '[h]oncho --procfile Procfile.dev' || echo "No dev servers were running."

# Run the API with reload on :8000
[group('run')]
api:
    cd backend && uvicorn vfsb.main:app --reload --host 0.0.0.0 --port 8000

# Run the Taskiq worker, restarting it when Python files change
[group('run')]
worker:
    cd backend && watchfiles --filter python --target-type command 'taskiq worker vfsb.tasks:broker' src

# Run the public site's dev server on :5173 (server-side rendering)
[group('run')]
site:
    npm run dev --workspace @vfsb/site

# Run the admin's dev server on :5174
[group('run')]
admin:
    npm run dev --workspace @vfsb/admin

# Run backend tests; arguments go to pytest, e.g. `vf test -k rating -x`
[group('test')]
test *args:
    cd backend && pytest "$@"

# Run frontend tests (Vitest) in every workspace
[group('test')]
test-fe:
    npm test

# Check lint and formatting, Python and TypeScript
[group('quality')]
lint:
    cd backend && ruff check . && ruff format --check .
    npx biome check .

# Fix lint issues where possible and format everything
[group('quality')]
fmt:
    cd backend && ruff check --fix . && ruff format .
    npx biome check --write .

# Type-check Python (ty) and TypeScript (tsc)
[group('quality')]
typecheck:
    cd backend && ty check
    npm run typecheck

# Run every check CI runs: hooks, types, tests, migrations, client freshness, build
[group('quality')]
check: typecheck test test-fe migrations-check openapi-check
    pre-commit run --all-files
    npm run build

# Look for known vulnerabilities in Python and npm dependencies
[group('quality')]
audit:
    cd backend && uv audit --locked --preview-features audit-command
    npm audit --audit-level=high

# Apply database migrations
[group('database')]
migrate:
    cd backend && alembic upgrade head

# Create a migration from model changes: vf migration "add tournaments"
[group('database')]
migration message:
    cd backend && alembic revision --autogenerate -m "$1"

# Check that the models and the migrations agree
[group('database')]
migrations-check:
    cd backend && alembic upgrade head && alembic check

# Open psql on the development database
[group('database')]
psql *args:
    psql "$@"

# Drop and recreate the development database, then migrate
[group('database')]
db-reset:
    dropdb --if-exists --force vfsb
    createdb vfsb
    just migrate

# Regenerate packages/api-client from the backend's OpenAPI schema
[group('api')]
openapi:
    cd backend && python -m vfsb.devtools openapi > ../packages/api-client/openapi.json
    npm run generate --workspace @vfsb/api-client

# Fail if packages/api-client is out of date with the backend
[group('api')]
openapi-check: openapi
    git diff --exit-code -- packages/api-client || (echo "Run 'vf openapi' and commit the result." >&2; exit 1)

# Send a task to the worker and wait for the answer
[group('api')]
worker-ping:
    cd backend && python -m vfsb.devtools ping-worker
