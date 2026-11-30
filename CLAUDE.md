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

This is a monorepo. No application code exists yet; the planned layout is:

| Path | What it holds | Stack |
|---|---|---|
| `backend/` | API, business logic (results, totals, rating, lane draw), auth and roles | Python, FastAPI |
| `frontend/` | Public website and admin area | React |
| `mobile/` | Mobile app, planned for later | React Native |
| `docs/` | Product and domain documentation | Markdown |
| `designs/` | Brand, design tokens and HTML mockups of the website, mobile app and admin. Start at `designs/index.html` | HTML, CSS, SVG |

The web frontend and the future mobile app both use the same backend API, so keep business rules in the backend and don't duplicate them in clients.

When the code is added, put the commands for building, testing and running each app in this file. The pre-approved commands in `.claude/settings.json` assume the intended tooling: `uv` with `pytest`, `ruff` and `mypy` for the backend, and npm scripts named `lint`, `test`, `typecheck` and `build` for the frontend. Use those names, or update the settings to match.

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

Technology decisions go in `docs/decisions/`.

`docs/` is also an Obsidian vault (config in `docs/.obsidian/`). The files must stay readable on GitHub and without Obsidian:

- Use standard Markdown links with relative paths (`[text](domain.md)`), not `[[wikilinks]]`.
- Put images and other attachments in `docs/attachments/`.
- Don't make content depend on plugins (Dataview queries, Canvas, Excalidraw). Callouts, tables and Mermaid diagrams are fine, because GitHub renders them.
- `docs/` is the source of truth for anything that binds development. Notion keeps the project management material.

The docs were extracted from the [project's Notion workspace](https://app.notion.com/p/3d456919e4cb8143a7e5c35e9da587bc) and translated from Ukrainian. `US-*`, `REQ-*` and `R-*` IDs match Notion and the Trello board. Notion also holds the project management material (budget, schedule, stakeholders, status reports), which doesn't bind development. Two cautions about Notion:

- It began as a course assignment, so people's names are placeholders. Refer to roles, not names.
- Anything Notion describes after 04.12.2026 is simulated. Don't use it.

## Claude Code setup

- `.claude/settings.json`: shared permissions. Common read-only git, test, lint and build commands run without prompting, and `.env` files are blocked from reading. Personal overrides go in `.claude/settings.local.json`, which git ignores.
- `.claude/agents/domain-reviewer.md`: a subagent that checks code or a design against `docs/`. Run it after work on tournaments, results, ratings, the lane draw, roles or athlete data.
- `.claude/agents/designer.md`: a senior sports product and brand designer. Use it for visual identity, design tokens, typography, page and component designs, and design reviews. It writes its output to `designs/` (see `designs/README.md`). When building the frontend, take colours, type and spacing from `designs/tokens/` rather than hard-coding them.

## Conventions

- **Language:** use English terms in code. Ukrainian UI text follows the glossary in [docs/domain.md](docs/domain.md). Avoid a bare `Stage` in code: use `Tournament` for a championship stage, and `Qualification` or `Final` within an event.
- **Open questions:** where a rule is still listed in [docs/open-questions.md](docs/open-questions.md) (rating ties, final formats, lane draw, who enters results), don't guess. Ask, or make the behaviour easy to change and say so.
- **Personal data:** an athlete's public data is limited to full name, club and results. Birth date and contacts are private, and juniors' data needs particular care.
- **Audit trail:** every correction to a result records who changed it, when, why, and the old and new values.
