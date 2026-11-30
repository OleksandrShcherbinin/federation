# VFSB platform

The digital platform of the All-Ukrainian Sport Bowling Federation (ВФСБ): a public website with the tournament calendar, live results and the athlete rating, plus a competition management system for registration, the lane draw, result entry and rating calculation.

- Product and domain docs: [docs/README.md](docs/README.md)
- Design mockups: [designs/index.html](designs/index.html)
- Stack and workflow decisions: [docs/decisions/](docs/decisions/)

## Set up once

You need [Docker](https://docs.docker.com/engine/install/) and [VS Code](https://code.visualstudio.com/) with the Dev Containers extension (`ms-vscode-remote.remote-containers`). Everything else (Python, Node, PostgreSQL, the tools) runs in containers.

Add the `vf` command to your shell, adjusting the path to where you cloned the repo:

```bash
echo 'alias vf="$HOME/personal/federation/bin/vf"' >> ~/.bash_aliases
source ~/.bash_aliases
```

To commit from a host terminal (not from VS Code), also install pre-commit there: `uv tool install pre-commit`.

## Start working

```bash
vf start  # build the image the first time, start the containers, install dependencies
vf code   # open VS Code inside the dev container
```

Or open the folder in VS Code and choose **Reopen in Container**. Then, in a VS Code terminal:

```bash
vf dev    # API, worker, public site and admin, with reload
```

| URL | What |
|---|---|
| <http://localhost:8080> | Public site (server-rendered) |
| <http://localhost:8080/admin/> | Admin area |
| <http://localhost:8080/api/docs> | API documentation |
| `localhost:5432`, user and password `vfsb` | PostgreSQL, for database tools |

## Everyday commands

`vf` lists them all. The common ones:

| Command | Does |
|---|---|
| `vf test` | Backend tests; arguments go to pytest, e.g. `vf test -k rating` |
| `vf test-fe` | Frontend tests |
| `vf lint` / `vf fmt` | Check / fix lint and formatting |
| `vf typecheck` | ty and tsc |
| `vf check` | Everything CI runs, before you open a pull request |
| `vf migration "add tournaments"` | Create a migration from model changes, then `vf migrate` |
| `vf openapi` | Regenerate the TypeScript API client after changing the API |
| `vf psql` | Database shell |
| `vf stop` | Stop all containers when you finish (host terminal). Closing the VS Code window does the same. Everything is kept, so `vf start` is quick |
| `vf down` | Stop and remove the containers, for a clean start. Databases are kept |

`vf` works the same on the host and inside the container, except `vf start`, `vf stop`, `vf down` and `vf code`, which manage the containers and so run on the host. A VS Code terminal is inside the container; for a host terminal in VS Code use **Terminal: Create New Integrated Terminal (Local)**.

## Contributing

Branch from `main`, open a pull request, and merge after CI passes and someone reviews it. The pull request template lists the Definition of Done. Keep business rules in the backend. Where a rule is still open in [docs/open-questions.md](docs/open-questions.md), ask instead of guessing.
