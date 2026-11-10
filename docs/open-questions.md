# Open questions

This page has the interview still to finish, then the contradictions and gaps found in the source material.

## Interview to continue

Paused on 04.11.2026. Ask these one at a time, starting from the top, and record each answer in [rating-rules.md](rating-rules.md).

### Rating

1. **Next question:** if two athletes have the same ranking sum in the rating table, who is placed higher? For example, more wins or better finishes, the higher season average, or a shared position?
2. Do positions 34 and below get 0 points?
3. Does every stage of a championship count towards the rating, with equal weight?
4. When does a championship start and end?
5. Notion asks for a preliminary rating before the final one. Is that still wanted, and what makes it final?
6. Notion asks for a starting position for new athletes. Under the points system they seem to simply start at 0, so is any other rule needed?

### Tournament calculations

7. Is the qualification position based on the total of all games, including team event games? In the earlier example, does the top-16 cut use all 9 games?
8. What happens if athletes have equal qualification totals and every game is equal too?
9. How many games is a cup or step ladder match, and how is a tied match resolved?
10. In a round robin, how are athletes ordered if points and average are both equal?
11. In a round robin, a cup and a step ladder, can the number of finalists be any number, set in the format?
12. Do the team events have their own finals, and how are team standings and medals calculated?
13. Must the first release support all three final formats, and team standings and medals? (Open questions 4 and 4a.)
14. Should the points table and the "drop 2 worst" rule be settings per championship? (Open question 4b.)

### Lane draw

15. How are athletes assigned to lanes and shifts today, including any limits, seeding, or separating athletes from the same club?
16. What happens to the draw when a participant withdraws?

### People and access

17. Who registers athletes: the athletes, club representatives, or both? (Open question 1.)
18. Who enters and who corrects results? (Open question 2.)

### Test data

19. Can you share at least one real past tournament, with its results and expected rating, as a test case? Acceptance asks for 3.

### After the interview

1. Review all the docs together.
2. Choose the technology stack. Ask about the project owner's experience and preferences and about hosting, then recommend one backend, frontend and monorepo setup. Record it in `docs/decisions/`. This also settles open question 8.
3. Scaffolding the monorepo, `git init` and commits are separate requests.

## Contradictions and gaps

Each has a proposed default, which applies until the question is settled.

### 1. Who registers?

The success metric and the system acceptance criteria have athletes registering themselves, while US-08 has club representatives doing it. Athlete and club accounts are both out of scope.

**Proposed default:** one public form with no login that either can use, with an administrator confirming every application.

### 2. Who enters and corrects results?

AC-5 lets judges enter results and US-05 lets them correct results. The system acceptance criteria limit the admin area to the secretary and administrator roles, and give corrections to the chief secretary. The director is also named as entering results in REQ-012.

**Proposed default:** secretary and judge can both enter and correct results, with all corrections logged.

### 3. Offline entry and the no-PWA rule

US-01 requires entered data to survive a lost connection and sync later. That needs a service worker or similar on-device storage, while the out-of-scope list rules out a PWA.

**Proposed default:** the exclusion is read as covering an installable app for athletes. Offline-capable result entry for staff stays in scope.

### 4. Team events

Every story assumes individual participants, but the project owner confirmed that tournaments also include team events. They are in the data model, and the rules are in [rating-rules.md](rating-rules.md).

Not yet settled: whether the first release must calculate team standings and medals, or only store the team games.

**Proposed default:** none yet.

### 4a. Final formats

The stories don't mention finals, but the project owner confirmed that round robin, step ladder and cup finals exist and decide the positions that feed the rating. Result entry, public tables and the draw all need to handle them, which is well beyond the story estimates in Notion.

The project owner also requires formats to be configurable (OWN-01), including tie resolution by replaying frames, which means entering partial games.

Not yet settled: whether the first release must support all three final formats.

**Proposed default:** none yet.

### 4b. Is the rating itself configurable?

Formats cover how a tournament is played. It isn't settled whether the points table and the "drop 2 worst results" rule can also change.

**Proposed default:** store them as settings per championship, so past championships stay reproducible if the rules change.

### 5. Divisions, handicaps and juniors

The project owner confirmed that men and women are the main groups, seniors or juniors are sometimes added, and each group has its own rating. How the added groups overlap with the main ones, and whether handicaps apply, is deferred.

**Proposed default:** treat US-04's "divisions" and US-11's "categories" as these groups. Start with men and women, and keep groups as data so more can be added.

### 6. Differing quality targets

Browser and width lists differ between sources, as do PageSpeed at least 70 and Lighthouse at least 80.

**Proposed default:** use all listed browsers and widths. Apply each score to the page it was set for. [quality.md](quality.md) already reflects this.

### 7. Page list

The "6 key pages" are home, calendar, results, rating, clubs and news. The stories and the stakeholder interview also expect a tournament page, an athlete page, regulations documents and game rules.

**Proposed default:** treat these as additional pages. The 6 pages are the ones with full custom designs.

### 8. Build or adopt?

The risk register proposes checking off-the-shelf tournament modules before building (R-007). Its criteria for adopting one are: covers at least 70% of REQ-012, allows the VFSB rating formula to be configured, exports data, and costs at most $300 a year. No real result of that check is recorded.

**Proposed default:** to be settled during the technology decision.

### 9. Budget and running costs

Notion's $10,000 budget and hosting estimate were tied to the original schedule and paid contractors. It isn't clear whether they still apply.

**Proposed default:** treat low running cost as a soft constraint until confirmed.

### 10. Design inputs

Notion plans a brand book and designs for the key pages, but they aren't in the material reviewed, and their status is unknown.

**Proposed default:** none yet. The frontend needs either these assets or a decision to proceed with a temporary theme.
