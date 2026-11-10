# Rating and lane draw rules

> **Status: incomplete.** Notion doesn't contain the actual rules, only requirements about them. This page is written from the project owner's explanation, and the remaining questions are listed in [open-questions.md](open-questions.md#interview-to-continue).

## What is already required

- The rating recalculates automatically when a tournament closes, using the formula from the rating regulations.
- Results for 3 past tournaments must reproduce the manual calculation exactly.
- A new athlete with no history gets a starting position under the regulations.
- Each recalculation produces a dated snapshot, and the table shows the position change against the previous one.
- Reopening a closed tournament triggers a recalculation.
- A preliminary rating is published before the final one.
- The rating can be filtered by category and club.
- The draw assigns participants to lanes and shifts. One draw format is enough for the first release.

## Rating points per tournament

Confirmed by the project owner: an athlete's rating comes from their position in the tournament's final table, not directly from pins or average.

| Final position | Points |
|---|---|
| 1 | 36 |
| 2 | 34 |
| 3 | 32 |
| 4 | 30 |
| 5 | 29 |
| Each further position | 1 point less than the position above |

From position 4 down, this works out as `points = 34 - position`, so position 33 gets 1 point. **Unconfirmed:** that position 34 and below get 0 points.

## Combining tournaments

Confirmed by the project owner:

- One season is one championship, and a championship is made up of tournaments, which are its stages.
- An athlete's rating total is the sum of their points from all stages of the championship, minus their 2 worst results.
- A missed stage counts as 0 points, so missed stages are dropped first.
- The total resets when a new championship starts.

For example, in a 7-stage championship an athlete who plays 4 stages has 3 zeros. Two of the zeros are dropped, so all 4 played results count.

The rating table shows both sums: the total, and the total minus the 2 worst results. The second sum sets the ranking.

During a championship, stages not yet played count as zeros when choosing the 2 worst. For example, an athlete with 30, 25 and 20 points after 3 of 7 stages has a total of 75. Two zeros are dropped, so the ranking sum is also 75.

## Tournament structure and team events

Confirmed by the project owner:

- One tournament combines an individual event with team events (doubles, trios, teams of four or five).
- For example, on day 1 athletes play a 6-game individual qualification, and on day 2 they play a 3-game team-of-four qualification.
- All 9 of those games are stored in the individual results table.
- Team event results don't affect the personal rating. A team gold medal, for example, adds nothing to it.

## Finals

Confirmed by the project owner:

- A final stage follows qualification, and the top qualifiers go through to it.
- The format varies:
  - **Round robin:** for example, the top 8 qualify and each plays every other.
  - **Step ladder.**
  - **Cup:** for example, the top 16 qualify, 1st plays 16th, and the winner goes on.
- The final rating is calculated after all stages, including finals. A tournament's rating points therefore depend on the position after the finals.

### Finishing positions

Confirmed by the project owner:

- **Cup final:** athletes who lose in the same round share a position, and each gets that position's full points. The positions they would otherwise have taken are skipped.
- **Athletes who don't reach the final** keep their qualification position.

Worked example for a top-16 cup final:

| Result | Position | Points each |
|---|---|---|
| 2 losing semi-finalists | 3rd | 32 |
| 4 losing quarter-finalists | 5th | 29 |
| 8 who lose in the first round | 9th | 25 |
| Qualified 17th | 17th | 17 |

- **Round robin final, current rules:** 3 points for a game win, 1 for a draw, 0 for a loss. The highest points total wins. If points are equal, the higher average across the round robin games wins. Qualification scores don't count.

- **Step ladder final:** with the top 4, 4th plays 3rd, the winner plays 2nd, and that winner plays 1st for the title. Each loser finishes in the position they lost from, so the losers finish 4th, 3rd and 2nd.

- **Equal qualification totals:** the athlete with the higher score in the last game takes the higher position. If those are equal, compare the game before it, and so on back through the games.

**Unconfirmed:** what happens if every game is equal.

## Groups

Confirmed by the project owner: there are 2 main groups, men and women. Seniors or juniors are sometimes added.

Each group has its own rating.

**Deferred by the project owner:** whether a senior or junior also competes in a main group, and whether any group gets a handicap. The data model should allow groups to be added without assuming the answers.

## Configurable formats

Confirmed by the project owner: the rules above are today's settings, not fixed logic. Staff must be able to create multiple named **formats**, and create a tournament by choosing a format. A format covers at least:

- Number of qualification games
- Final format (round robin, step ladder or cup)
- Points for a win, draw and loss, such as 20 points for a win instead of 3
- How ties are resolved, such as by the higher average, or by replaying the 9th and 10th frames

**Proposed:** the qualification tie rule is also a format setting.

Implementation should treat these as data, and tests should cover today's rules as one configured format.

**Proposed:** a tournament keeps its own copy of the format's settings, so that editing a format later can't change the results of past tournaments.

## Lane draw

Not yet explained. See [open-questions.md](open-questions.md#interview-to-continue).

## Worked examples

To be added: at least one real past tournament, with inputs and expected output, to use as a test fixture.
