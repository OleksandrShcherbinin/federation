# Developer documentation

This is what a developer needs to know to build the digital platform for the All-Ukrainian Sport Bowling Federation (ВФСБ, written VFSB in code and docs). The platform is a public website plus a competition management system, with a mobile app planned later.

## Reading order

1. [product.md](product.md): why this exists, who uses it, what is out of scope
2. [domain.md](domain.md): glossary, entities, tournament lifecycle, role permissions
3. [requirements.md](requirements.md): requirements, user stories, acceptance criteria
4. [rating-rules.md](rating-rules.md): rating and lane draw rules
5. [quality.md](quality.md): non-functional targets, operating conditions, Definition of Done
6. [open-questions.md](open-questions.md): contradictions and unknowns still to settle

Technology decisions are recorded in `decisions/`:

- [0001. Technology stack](decisions/0001-technology-stack.md)
- [0002. Development workflow](decisions/0002-development-workflow.md)

## Where these docs come from

The content was extracted from the [project's Notion workspace](https://app.notion.com/p/3d456919e4cb8143a7e5c35e9da587bc) and translated from Ukrainian. `US-*`, `REQ-*` and `R-*` IDs match Notion, so anything here can be traced back.

Project management material stays in Notion: budget, schedule, stakeholder and communication plans, status reports, and change control.

Three things to know when reading Notion:

- **It began as a project management course assignment.** The product and federation are real, but people's names are placeholders, so these docs refer to roles.
- **The closure and status pages are partly simulated.** Anything Notion describes after 04.12.2026 is modelled, including its results, figures and decisions. None of it is used here.
- **The Notion schedule doesn't bind development.** This is a real product with no fixed deadline, so dates are left out.
