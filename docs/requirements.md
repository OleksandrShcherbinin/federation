# Requirements

Stories are listed in Notion's backlog priority order, highest first. The Trello board uses the same IDs.

## Top-level requirements

### REQ-011: Modern responsive website with media content (Must have)

All key pages work well on mobile, with modern and clear navigation. The site has tournament photo galleries, a home page slider showing photos from the latest tournament, and a publishing editor with modern formatting (typography, spacing, quality photos in posts). The goal is to double traffic from about 100 to at least 200 visits a month within 3 months of launch.

Acceptance:

1. All key pages display correctly on a smartphone (mobile-friendly check and manual test).
2. The content manager publishes a news item with photos without a developer.
3. The slider shows photos from the latest tournament.
4. Analytics records visits.
5. Traffic reaches at least 200 visits a month within 3 months of launch.

### REQ-012: Competition management with immediate results and automatic rating (Must have)

The site's admin area becomes a competition management system. The director or secretary creates the sports calendar, tournament format and regulations, and quickly enters game results. Results appear on the site right after saving (within 5 minutes). Totals and averages are calculated automatically. The rating is recalculated and published automatically once the tournament ends, on the same day.

Acceptance criteria:

- **AC-1.** Given a tournament exists in the calendar and its participants are confirmed, when the secretary enters a round's results and saves, then the results appear on the public tournament page within 5 minutes.
- **AC-2.** Given all of an athlete's games are entered, when the secretary opens the tournament summary, then each athlete's total and average are calculated automatically and match the secretary's control calculation.
- **AC-3.** Given a tournament is marked as finished, when the secretary confirms final results, then the system recalculates the rating and publishes it the same day, labelled with the update date and time.
- **AC-4.** Given a saved result contains an error, when the secretary edits it, then the change is recorded in the change log and the totals and rating are recalculated automatically.
- **AC-5.** Given a judge has a role with limited rights, when they open the admin area during a tournament, then they can enter results but can't edit the calendar or regulations.

## Epics

| Epic | Stories | Points |
|---|---|---|
| E1: Results and rating | US-01, US-02, US-03, US-05, US-11, US-15 | 30 |
| E2: Tournament organisation | US-04, US-08, US-12 | 15 |
| E3: New website | US-07, US-09, US-10, US-13 | 18 |
| E4: Administration and analytics | US-06, US-14 | 5 |

## User stories

| # | ID | Epic | Points | Story |
|---|---|---|---|---|
| 1 | US-01 | E1 | 8 | As the **chief secretary**, I want to enter each participant's game results from a phone or tablet beside the lanes, so that results appear on the site within 5 minutes without copying from a paper protocol. |
| 2 | US-02 | E1 | 8 | As the **chief secretary**, I want athlete ratings recalculated automatically under the rating regulations after a tournament closes, so that the updated rating is published on the day the tournament ends, with no manual Excel work. |
| 3 | US-03 | E1 | 5 | As an **athlete or fan**, I want to view the tournament results table on my smartphone during play, so that I can see places, totals and averages without waiting for the final protocol. |
| 4 | US-04 | E2 | 5 | As the **chief secretary**, I want to create a tournament with dates, format, number of games and divisions, so that the system calculates totals, averages and places correctly. |
| 5 | US-05 | E1 | 3 | As a **judge**, I want to correct a wrongly entered result, recording who changed it, when and why, so that the protocol stays reliable and disputes can be checked. |
| 6 | US-06 | E4 | 3 | As the **executive director**, I want to assign roles (secretary, judge, content manager, administrator), so that each person can change only their part of the data. |
| 7 | US-07 | E3 | 8 | As a **smartphone visitor**, I want a responsive site where the calendar, results and rating are at most 3 clicks from the home page, so that I can find information quickly. |
| 8 | US-08 | E2 | 5 | As a **club representative**, I want to register athletes for a tournament through an online form, so that the secretary gets a ready participant list with no calls or spreadsheets. |
| 9 | US-09 | E3 | 3 | As an **athlete**, I want to see the season's tournament calendar with dates, venue and regulations, so that I can plan my participation early. |
| 10 | US-10 | E3 | 5 | As the **content manager**, I want to publish news and photo galleries through the admin area without a developer, so that the site is updated every week. |
| 11 | US-11 | E1 | 3 | As an **athlete**, I want to view the overall rating with filters by category and club, so that I know my position among rivals. |
| 12 | US-12 | E2 | 5 | As the **chief secretary**, I want participants assigned to lanes automatically under the regulations, so that tournament preparation takes minutes rather than hours. |
| 13 | US-13 | E3 | 2 | As a **visitor**, I want a home page slider with key events, so that I immediately learn about the next tournament and the latest results. |
| 14 | US-14 | E4 | 2 | As the **executive director**, I want a monthly site traffic report, so that I can check progress towards at least 200 visits a month. |
| 15 | US-15 | E1 | 3 | As an **athlete**, I want a public page showing my tournament history and rating trend, so that I can track my progress. No login is required. |

### Added by the project owner

These aren't in Notion, so they use their own IDs.

| ID | Epic | Story |
|---|---|---|
| OWN-01 | E2 | As the **chief secretary**, I want to create named competition formats and choose one when creating a tournament, so that changing the rules doesn't need a developer. A format sets the number of qualification games, the final format, match points and tie resolution. See [rating-rules.md](rating-rules.md#configurable-formats). |
| OWN-02 | E1 | As the **chief secretary**, I want to run finals after qualification (round robin, step ladder or cup), so that final positions and rating points reflect the finals. |
| OWN-03 | E1 | As the **chief secretary**, I want to run team events (doubles, trios, teams of four or five) within a tournament, with their games also counted in the individual results table. Team placings don't affect the personal rating. |

## Detailed acceptance criteria

### US-01: Result entry

- [ ] Happy path: the secretary picks tournament, then stage, then participant, and enters a game score (0–300) in at most 3 actions per game.
- [ ] Series total, average and place in the stage recalculate automatically right after a game is saved.
- [ ] A saved result appears on the public tournament page within 5 minutes (target: within 1 minute).
- [ ] Edge case: a value outside 0–300 or a non-integer is rejected with a clear message in Ukrainian, and the game isn't saved.
- [ ] Edge case: entering the same game again for the same participant is blocked with a warning (duplicate protection).
- [ ] Edge case: if the bowling centre loses internet, entered data isn't lost. It is stored on the device and synced when the connection returns, and the secretary sees a "not synced" status.
- [ ] Devices: the form is comfortable on smartphones from 360 px and on tablets, and score fields open a numeric keyboard.
- [ ] Performance: saving a game takes at most 2 s on 4G. A tournament of 48 participants × 6 games can be entered without errors, checked on data from a past tournament.

### US-02: Automatic rating

- [ ] Happy path: after "Close tournament", all participants' ratings recalculate automatically using the formula from the regulations, as agreed with the chief secretary.
- [ ] Performance: recalculation for 300+ athletes takes at most 1 minute, and the updated rating is published on the day the tournament closes.
- [ ] Accuracy: ratings the system recalculates for 3 past tournaments match the secretary's manual calculation 100%.
- [ ] Edge case: a tournament can't be closed while games are missing, and the system lists what is missing.
- [ ] Edge case: a new athlete with no history gets a starting position under the regulations rather than an error.
- [ ] Edge case: after closing, results are locked. They can change only when a judge reopens the tournament and gives a reason. The rating is then recalculated and the change logged.
- [ ] Desktop and mobile: the rating table shows the last update date and each athlete's position change (↑/↓) against the previous rating.
- [ ] The previous rating is kept as a dated snapshot (archive), so a recalculation can be checked or rolled back.

### US-03: Live results table

- [ ] Happy path: the tournament page shows a table with place, full name, club, score of each game, total and average.
- [ ] The table refreshes automatically at least every 60 s without a page reload, and shows the time of the last update.
- [ ] Mobile: at 360 px the table reads without horizontal page scrolling. Place, name and total stay fixed, and individual games expand on tap.
- [ ] Performance: first load takes at most 3 s on 4G, and Lighthouse Performance on mobile is at least 80.
- [ ] Searching by surname or filtering by club finds a participant in at most 2 actions.
- [ ] Edge case: before the tournament starts, the page shows participants and the schedule rather than an empty table. If data is temporarily unavailable, it shows a message and the last saved results.
- [ ] Devices: works in the latest Chrome, Safari on iOS and Samsung Internet, and on desktop from 1280 px.
- [ ] Links to a tournament have a preview (name, date, venue) for sharing in Telegram and Facebook.

## Release acceptance

### Website

- [ ] Home (with slider), calendar, results, rating, clubs, and news with photo galleries are published according to the approved designs.
- [ ] Responsive behaviour is checked at 360, 768 and 1440 px in Chrome, Safari on iOS and Firefox, with no open Critical or High defects.
- [ ] Google PageSpeed Insights (mobile) scores the home page at least 70.
- [ ] Content is migrated (news, regulations, tournament history), a link checker finds no broken links, and old URLs return 301 redirects.
- [ ] The site runs only on HTTPS with a valid certificate, and Google Analytics 4 records visits.
- [ ] Domain, hosting and analytics accounts belong to the federation, with access handed to the executive office.
- [ ] The content manager publishes a test news item with a 10-photo gallery and updates the home page slider without a developer's help.

### Competition system

- [ ] An athlete registers for a tournament from a smartphone in at most 5 minutes, tested with 3 users. An administrator confirms the application and marks payment status.
- [ ] The draw produces a lane assignment for a 48-participant test tournament, and the start list can be printed or exported to PDF.
- [ ] A game result appears on the site within 5 minutes of entry, with totals and averages calculated automatically.
- [ ] The rating recalculates automatically on the day a tournament ends and matches manual calculation 100% on data from 3 past tournaments.
- [ ] The chief secretary can correct a result manually, and every edit is logged (who, when, old and new value).
- [ ] Athletes' birth dates and contacts, including those of minors, aren't shown publicly. The admin area is restricted by role.
- [ ] User acceptance testing with representatives of at least 3 clubs is complete, with no open Critical or High defects. A paper fallback for the protocol is available.
- [ ] A full tournament has been rehearsed on historical data (registration, draw, results, rating) before the first live use.
