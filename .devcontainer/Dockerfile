# Development image for the VFSB monorepo: Python 3.14 and uv for the backend,
# Node 26 for the frontend, and the command-line tools the justfile uses.
# VS Code (Dev Containers) and `vf up` both build this same file.
# Production images are separate and come later.

# Tools copied in from their official images. Dependabot keeps these tags current.
FROM ghcr.io/astral-sh/uv:0.13.9 AS uv
FROM node:26-trixie-slim AS node

FROM mcr.microsoft.com/devcontainers/python:3.14-trixie

# Node and npm. Node 25+ no longer bundles corepack, and we use npm anyway.
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

COPY --from=uv /uv /uvx /usr/local/bin/

# psql 18 to match the database server (Debian trixie ships 17).
RUN install -d /usr/share/postgresql-common/pgdg \
 && curl -fsSL -o /usr/share/postgresql-common/pgdg/apt.postgresql.org.asc \
      https://www.postgresql.org/media/keys/ACCC4CF8.asc \
 && echo "deb [signed-by=/usr/share/postgresql-common/pgdg/apt.postgresql.org.asc] https://apt.postgresql.org/pub/repos/apt trixie-pgdg main" \
      > /etc/apt/sources.list.d/pgdg.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends postgresql-client-18 \
 && rm -rf /var/lib/apt/lists/*

# Command-line tools, pinned. uv installs each into its own isolated environment.
ENV UV_TOOL_DIR=/opt/uv-tools \
    UV_TOOL_BIN_DIR=/usr/local/bin
RUN uv tool install rust-just==1.59.0 \
 && uv tool install pre-commit==4.7.0 \
 && uv tool install honcho==2.0.0 \
 && just --completions bash > /etc/bash_completion.d/just \
 && echo 'complete -F _just vf' > /etc/bash_completion.d/vf

# The backend venv lives outside the bind-mounted repo, so a `uv` run on the
# host never fights with the container over backend/.venv. It is on PATH, so
# pytest, ruff, alembic and friends work without `uv run`.
# VFSB_DEVCONTAINER tells bin/vf that it is already inside the container.
ENV UV_PROJECT_ENVIRONMENT=/opt/venv \
    VIRTUAL_ENV=/opt/venv \
    UV_LINK_MODE=copy \
    VFSB_DEVCONTAINER=1 \
    PATH=/workspaces/federation/bin:/opt/venv/bin:$PATH
# Login shells (VS Code terminals) rebuild PATH in /etc/profile.d, so add ours last.
RUN echo 'export PATH="/workspaces/federation/bin:/opt/venv/bin:$PATH"' > /etc/profile.d/zz-vfsb.sh

# Mount points for the named volumes in compose.yaml. Creating them here gives
# the volumes the vscode user's ownership on first use.
RUN mkdir -p /opt/venv /home/vscode/.cache /home/vscode/.npm \
 && chown -R vscode:vscode /opt/venv /home/vscode/.cache /home/vscode/.npm

USER vscode
