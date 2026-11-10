# Product

## The problem

The federation has run national championships, kept athlete ratings and brought regional clubs together since 2005. All of this depends on manual work:

- The website at [bowling.com.ua](https://bowling.com.ua) is outdated, hard to navigate and poor on phones. It can publish little more than a headline, text and a low-quality photo.
- Tournament registration happens by correspondence and phone.
- The lane draw and results are handled by hand, on paper protocols.
- Ratings are recalculated manually in Excel and appear weeks late.
- Running a tournament depends on one person's free time.

## What we are building

1. **Public website:** a modern, mobile-friendly site with calendar, results, ratings, clubs, news and photo galleries. It replaces the current site on the same domain.
2. **Competition management system:** online registration, lane draw, result entry during play, and automatic rating calculation. It is part of the site's admin area and publishes directly to the public pages.

The lasting value is that the federation stops depending on manual work and gains a base for later steps, starting with a mobile app and online payments.

## Users and roles

| Role | What they need |
|---|---|
| Athlete | Find the calendar and rules, register for tournaments, follow results, see their rating and history |
| Fan or visitor | Follow results live on a phone, read news, view photos |
| Club representative | Register athletes without calls or spreadsheets |
| Chief competition secretary | Set up tournaments, enter results beside the lanes, close tournaments. Owns the rating logic and accepts the competition features |
| Judge | Correct results with an audit trail. Whether judges also enter results is an [open question](open-questions.md#2-who-enters-and-corrects-results) |
| Content manager | Publish news, galleries and the home page slider without a developer |
| Executive director | Assign roles, read traffic reports. Owns the product |
| Administrator | Confirm registrations and record payment status |

The people who will use the admin area most need training, so it has to be simple. The director and the secretary are named as the main people needing it.

## Measurable outcomes

| Outcome | Target |
|---|---|
| Tournament administration time | From about 16 hours to 8 hours or less |
| Tournament run entirely through the system | At least 1, as the first real-world validation |
| Athletes registering online on their own | At least 80% |
| Result visible on the site after entry | Within 5 minutes |
| Rating published after a tournament ends | Within 24 hours, and same day as the working target |
| Site traffic | From about 100 to at least 200 visits a month, within 3 months of launch |

The 16-hour and 100-visit baselines are estimates, to be confirmed by measurement.

## Out of scope for the first release

| Item | Why, or what happens instead |
|---|---|
| Mobile app, native or PWA | The next step after this project. See [open question 3](open-questions.md#3-offline-entry-and-the-no-pwa-rule) on offline entry |
| Online payment of entry fees | Needs a payment provider, accounting processes, refunds and handling of minors' data. For now athletes pay by bank details and an administrator confirms |
| Integration with lane scoring systems (Brunswick, QubicaAMF) | Export ability is unconfirmed, so results are entered by hand. Import can be considered later if centres can supply an export |
| Club accounts with self-managed team rosters | Moved to a later phase |
| Athlete accounts | Moved to a later phase. The public athlete page (US-15) gives similar value without a login |
| English version and international ratings | Don't serve the main goal |
| Game video and live streams | Wanted by the federation, but a later phase |
