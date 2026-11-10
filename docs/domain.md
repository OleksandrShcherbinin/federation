# Domain

## Glossary

Use the English term in code and the Ukrainian term in the UI.

| English (code) | Ukrainian (UI) | Meaning |
|---|---|---|
| Federation (VFSB) | Всеукраїнська федерація спортивного боулінгу (ВФСБ) | The organisation that owns the product |
| Championship | Чемпіонат | One season. It is made up of numbered stages, such as "7 етап 26ЧУ", and its rating total resets when the next one starts |
| Tournament, championship stage | Турнір, етап чемпіонату | A competition event in the calendar. A championship's tournaments are its stages |
| Event | Вид програми (provisional) | A part of a tournament: the individual event, or a team event such as doubles, trios, or teams of four or five. See the note below |
| Qualification | Кваліфікація | A set of games within an event, such as 6 individual games |
| Format | Формат | A named, reusable set of competition rules chosen when creating a tournament |
| Final stage | Фінал | The stage after qualification, for the top qualifiers |
| Round robin | Кругова система | A final format in which each finalist plays every other |
| Step ladder | Степледер (provisional) | A final format in which the lowest finalist plays the next one up, and the winner moves up until the title match against 1st |
| Cup | Кубкова система | A knockout final format, where 1st plays 16th and the winner goes on |
| Team | Команда | Athletes playing together in a team event |
| Division | Дивізіон | A competition group within a tournament |
| Category | Категорія | A rating filter for athletes. Definition is pending, see [rating-rules.md](rating-rules.md) |
| Game | Гра | One bowling game, scored as an integer from 0 to 300 |
| Series total | Сума серії | Sum of a participant's game scores |
| Average | Середній бал | Mean game score |
| Place | Місце | Rank within a stage or tournament |
| Rating | Рейтинг | The federation's official athlete ranking |
| Rating regulations | Положення про рейтинг | The document defining how the rating is calculated |
| Regulations | Положення, регламент | Rules for the tournament or competition |
| Lane | Доріжка | A bowling lane |
| Shift | Зміна | A session of play on lanes at a set time |
| Lane draw | Жеребкування | Assigning participants to lanes and shifts |
| Start list | Стартовий лист | Printable list of who plays where |
| Protocol | Протокол | The official record of results |
| Application | Заявка | A request to take part in a tournament |
| Entry fee | Стартовий внесок | Fee to take part, paid by bank details |
| Chief competition secretary | Головний секретар змагань | Runs tournaments and owns the rating logic |
| Panel of judges | Суддівська колегія | The judges, who also take part in accepting the system |
| Junior | Юніор | A young athlete, whose personal data needs particular care |

**Note on "stage":** the project owner uses it for a tournament within a championship. US-01 uses it for a part of a tournament, with places ranked "in the stage". These docs read that as a qualification or final stage within an event, which is unconfirmed. In code, avoid a bare `Stage`: use `Tournament` for a championship stage and `Qualification` or `Final` within an event. The Ukrainian term for "event" also needs confirming.

## Entities

Notion names tournament, participant, application, game, result and rating. The rest below are inferred from the stories, and the model isn't designed yet.

**Competition**

- **Athlete:** full name and club are public. Birth date and contacts are private.
- **Club**
- **Championship:** one season, made up of tournaments.
- **Format:** reusable rules: qualification games, final format, match points, tie resolution.
- **Tournament:** a stage of a championship, with dates, venue, chosen format, divisions, regulations document.
- **Event** and **Division**, within a tournament.
- **Team:** athletes playing together in a team event.
- **Final:** the format (round robin, step ladder or cup) and its matches between finalists.
- **Application:** athlete, tournament, confirmation status, payment status.
- **Participant:** an athlete confirmed for a tournament.
- **Lane assignment:** participant, lane, shift.
- **Game result:** participant, tournament, event, game number, score. Unique per participant, event and game number. Games from team events also count in the athlete's individual results table.
- **Result change log entry:** who, when, why, old value, new value.
- **Rating snapshot:** a dated, archived set of athlete positions, with the position change against the previous snapshot.

**Website**

- **News post**, **Photo gallery**, **Document**, **Home page slide**

**Access**

- **User** and **Role**

## Tournament lifecycle

Notion describes these steps but doesn't define states, so the names below are a working proposal.

1. **Draft:** the secretary creates the tournament with its format, games and divisions.
2. **Registration open:** applications arrive, an administrator confirms them and marks payment.
3. **Draw:** participants are assigned to lanes and the start list is produced.
4. **In progress:** results are entered and published live.
5. **Closed:** closing is blocked while games are missing. Results lock and the rating recalculates and publishes.
6. **Reopened:** a judge reopens the tournament and gives a reason. After correction it closes again, the rating recalculates, and the change is logged.

The public tournament page shows participants and the schedule before play starts, then the live table.

## Role permissions

This table is derived from the stories, and the sources disagree on some cells.

| Action | Director | Secretary | Judge | Administrator | Content manager | Public |
|---|---|---|---|---|---|---|
| Assign roles | ✅ | | | | | |
| Manage calendar, formats, regulations | ✅ | ✅ | ❌ | | | |
| Confirm applications, mark payment | | | | ✅ | | |
| Enter results | ✅ | ✅ | ⚠️ | | | |
| Correct results (logged) | | ✅ | ⚠️ | | | |
| Close tournament | | ✅ | | | | |
| Reopen closed tournament | | | ✅ | | | |
| Run the lane draw | | ✅ | | | | |
| Publish news, galleries, slider | | | | | ✅ | |
| Read traffic reports | ✅ | | | | | |
| Submit an application | | | | | | ⚠️ |
| View results, rating, calendar, news | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

⚠️ See [open question 1](open-questions.md#1-who-registers) on applications and [open question 2](open-questions.md#2-who-enters-and-corrects-results) on results. A blank cell means the sources don't grant the action. The administrator's full powers aren't defined.

Public data about an athlete is limited to full name, club and results.
