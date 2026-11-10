# Quality and operating conditions

## Operating conditions

These come from how and where the system is used, and they should shape the architecture.

- **Unreliable venue connectivity.** Bowling centres often have weak Wi-Fi, and result entry happens beside the lanes on a phone or tablet. Entered data must survive a lost connection and sync later (US-01).
- **War conditions.** Air raid alerts and winter power cuts are expected and can interrupt a tournament or the people running it. A paper protocol remains the fallback, and tournament-day use shouldn't rely on a single device or connection.
- **Trust matters more than features.** The rating is the federation's official record. Judges and athletes will return to paper if they can't trust and check the numbers.
- **Small team and low traffic.** Today's site gets about 100 visits a month. The expected load is small, except for spikes during tournaments. Volunteers run the system, so operations must stay simple.
- **Handover to the federation.** Domain, hosting and analytics accounts must belong to the federation, not an individual.

## Non-functional targets

| Area | Target | Source |
|---|---|---|
| Publish delay | Result public within 5 min of saving, target within 1 min | US-01 |
| Public table refresh | At least every 60 s without a reload | US-03 |
| Save | At most 2 s on 4G | US-01 |
| Page load | At most 3 s on 4G | US-03, Definition of Done |
| Rating recalculation | At most 1 min for 300+ athletes | US-02 |
| Tournament size to test | 48 participants × 6 games | US-01 |
| Tournament page score | Lighthouse Performance (mobile) at least 80 | US-03 |
| Home page score | PageSpeed Insights (mobile) at least 70 | Website acceptance |
| Navigation | Calendar, results and rating within 3 clicks of home | US-07 |
| Registration | At most 5 minutes on a smartphone | System acceptance |
| Colour contrast | Main text and background at least 4.5:1 (WCAG AA) | Brand acceptance |

**Browsers and widths:** latest Chrome (including Android), Safari on iOS, Samsung Internet and Firefox. Widths 360, 768, 1280 and 1440 px.

## Data integrity and privacy

- Scores are integers from 0 to 300. Other values are rejected with a clear Ukrainian message.
- One result per participant, stage and game, with duplicates blocked.
- Every result correction records who, when, why, and the old and new value.
- Closed tournaments are locked until explicitly reopened with a reason.
- Rating snapshots are archived by date so that a recalculation can be checked or rolled back.
- Birth dates and contacts, including those of minors, are never public. Public athlete data is limited to full name, club and results.
- Admin functions are available only by role.
- The site runs only on HTTPS.

## Migration from the current site

- The current site is at `bowling.com.ua`. News, regulations and tournament history need to move.
- Old URLs must return 301 redirects. Observed patterns include `/news/?category_id=0&id=2903`, `/?id=4` and `/sport/?sitearea=sports`.
- The volume of content is unknown, so audit it before estimating the migration.
- Access to the domain and hosting is held by an external administrator. Develop on a temporary subdomain, and don't assume access until it is confirmed.

## Sharing and analytics

- Tournament links show a preview (name, date, venue) in Telegram and Facebook, where the federation shares its news. Pages therefore need server-provided metadata.
- Google Analytics 4 records visits, supporting the monthly traffic report (US-14).

## Definition of Done

Applies to every story:

- [ ] All acceptance criteria are met.
- [ ] Code is in Git, and changes go through a pull request with a review.
- [ ] Automated tests cover calculation logic (totals, averages, places, rating), and existing tests still pass.
- [ ] Manually tested against the acceptance criteria on staging, with no blocking or critical defects. Non-critical defects are logged separately.
- [ ] Checked on a smartphone (Chrome on Android, Safari on iOS, from 360 px) and on desktop (from 1280 px).
- [ ] Competition features are checked on real data from at least one past tournament.
- [ ] Pages open within 3 s on 4G, and saves finish within 2 s.
- [ ] Admin functions are restricted by role, and public pages show only an athlete's name, club and results.
- [ ] The user guide for the secretary or content manager is updated.
- [ ] Demonstrated and accepted by the product owner, together with the chief secretary for competition features, then deployed to production.

Test coverage has no percentage target. Testing effort goes to the calculations, because they carry the most risk.

## Engineering risks

| ID | Risk | Response |
|---|---|---|
| R-009 | Manual entry errors lead to a wrong rating and lost trust | Secretary double-check, change log, preliminary rating before the final one, automated tests of the formula on historical tournaments |
| R-003 | The rating logic lives with one person | Write the rules down, with worked examples, before building the rating engine |
| R-004 | Domain and hosting access is held by a third party | Deploy to a temporary subdomain, with a new domain and redirect as the fallback |
| R-005 | Blackouts and alerts disrupt testing and tournaments | Offline entry, paper fallback, backup power and internet on tournament day |
| R-001 | The competition system isn't ready for a live tournament | Deliver in increments: registration, then draw and results, then rating. A secretary can calculate the rating from an export as a manual fallback |
| R-007 | Opportunity: an off-the-shelf tournament module could reduce the work | See [open question 8](open-questions.md#8-build-or-adopt) |
| R-008 | Opportunity: scoring systems might export results | Ask bowling centres for a sample export. Any import comes after the first release |
