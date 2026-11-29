# Admin area: competition management system (desktop and tablet)

> **Temporary theme, pending approval by the federation's leadership.** Built on the approved foundation in [`../README.md`](../README.md): tokens, `vfsb.css` components, e-Ukraine type. The phone lane-side result entry lives in [`lane/`](lane/) and is designed separately.

Ukrainian only, no language switch. Client-side app behind a login, no SSR. Designed at 1440 px, with working layouts at 1280, 1024 and 768 px, in light and dark.

## Viewing

```sh
cd designs && python3 -m http.server 8000
# open http://localhost:8000/admin/index.html
```

- Theme switch bottom right (from `../assets/mockup.js`); `?theme=dark` forces dark.
- **«Нотатки макета»** switch bottom left hides the violet review layer (open questions, developer notes). `?clean` hides notes and closes drawers, for screenshots of the bare UI.
- Each page ends with a **state board** («Стани …»): dialogs, empty, loading, error and locked states rendered inline. Buttons and table cells on the page open the same dialogs as real modals.

## Pages

| File | Screen | Signed-in role in the mockup | Covers |
|---|---|---|---|
| `index.html` | Огляд: live tournament panel (game 4 of 6, 412 of 480 results, 3 pending on devices, 1 conflict, device status), tasks for every role, registration deadlines, recent corrections, season stages, quick actions | Головний секретар змагань | REQ-012, US-01 (sync status), US-02, US-05, US-08, US-12 |
| `tournaments.html` | Tournament list: lifecycle status filter with counts, search and filters, «next step» per tournament, current/past groups | Головний секретар | US-04, US-09, OWN-01, REQ-012 |
| `tournament-edit.html` | Create/edit «27ЧУ · 5 етап»: 7 sections with a stepper, autosaved draft, venue and lanes, shifts, format, events, groups, qualification games, final format, tie rule, entry fee and bank details, registration window and limits, documents upload, publish checklist | Головний секретар | US-04, OWN-01, OWN-02, OWN-03, US-08, US-09, REQ-012 |
| `registrations.html` | Applications for «27ЧУ · 4 етап»: separate application and payment status, KPI and capacity, filter chips, bulk actions, detail drawer with public vs private data, junior flag and guardian consent | Адміністратор | US-08, system acceptance (admin confirms, marks payment; private data not public), REQ-012 |
| `lane-draw.html` | Draw for «Зимовий кубок ВФСБ»: method (configurable), reproducible draw code, lanes × shifts grid, swap by drag or select-then-select or «Перемістити…», checks, withdrawn application, lock and publish, history | Головний секретар | US-12, system acceptance (draw for a 48-player test, start list PDF) |
| `results.html` | Results control for «27ЧУ · 3 етап»: athletes × games grouped by device, saved / corrected / pending / conflict / playing cells, correction dialog with reason, conflict resolution, audit trail side panel, close tournament (blocked, confirm), closed state and «Відкрити повторно» with reason | Головний секретар | US-01, US-02 (close, lock, reopen), US-05, REQ-012 AC-1, AC-2, AC-4, AC-5 |
| `rating.html` | Rating: recalculation after the 2nd stage was reopened and closed again, diff against the current official snapshot, publish as preliminary or official dated snapshot, snapshot archive with compare and rollback with reason, rating rules (points table, drop 2 worst, tie rule) | Головний секретар | US-02, US-11 (data), REQ-012 AC-3, R-009 |
| `news-edit.html` | News editor (title, lead, cover from the stage gallery, alt text, photo consent, formatting toolbar, results-table embed, schedule, related tournament, link previews for Telegram and Facebook, slug) and home slider manager | Контент-менеджер | US-10, US-13, REQ-011 |
| `users.html` | Users and roles: team list with role, scope and status, invite with role and tournament scope, role permissions matrix from `docs/domain.md` | Виконавчий директор | US-06, REQ-012 AC-5 |

Sections «Спортсмени», «Клуби», «Галерея» are in the navigation but not drawn in this set; clicking them shows a toast.

## Shell

```
┌──────────────┬───────────────────────────────────────────────────────────┐
│ ВФСБ [АДМІН] │ ☰  [● НАЖИВО  ТУРНІР 27ЧУ · 3 етап · Київ ▾]   ✓ Онлайн · усе збережено  ?  ГМ Ганна Мороз ▾ │
│              ├───────────────────────────────────────────────────────────┤
│ ▌Огляд       │ Огляд / Турніри / 27ЧУ · 3 етап / Результати                │
│ ЗМАГАННЯ     │ 27ЧУ · 3 ЕТАП · КИЇВ            (overline: the tournament) │
│  Турніри     │ Результати                       [secondary] [accent/danger]│
│  Заявки   7  │ status badge · context · updated time                     │
│  Спортсмени  │ Налаштування | Заявки | Жеребкування | Результати | Протокол│
│  Клуби       │ ▰▰▰▰▰▱▱ lifecycle                                          │
│  Рейтинг  1  │                                                           │
│ САЙТ         │ content: panels, tables, side panels                      │
│  Новини      │                                                           │
│  Галерея     │                                                           │
│ ДОСТУП       │                                                           │
│  Користувачі │                                                           │
│  та ролі     │                                                           │
└──────────────┴───────────────────────────────────────────────────────────┘
```

| Part | Spec |
|---|---|
| Sidebar `.a-sidebar` | 264 px, fixed. Navy in both themes (blue-900 light, night-950 dark): white text 15.20:1, muted #A5B2C8 7.09:1. Mark `../brand/vfsb-mark.svg` 40 px + «ВФСБ» (Head Bold 22) + slanted yellow «Адмін» tag. Groups «Змагання», «Сайт», «Доступ» with 12 px uppercase labels. Items 46 px, icon 20 px; current = lighter fill + yellow slanted bar + yellow icon + `aria-current="page"`. Yellow count bubble for work waiting (new applications, rating to approve) with a hidden description |
| Below 1280 px | Sidebar becomes an off-canvas drawer opened by the burger in the top bar, with a scrim; Esc, × and the scrim close it. Full labels always: no icon-only rail, because the users have little training |
| Top bar `.a-topbar` | 64 px, sticky, surface colour. Tournament context switcher (status badge + «Турнір» + name + city and dates; popover lists current tournaments with status), sync pill `.v-sync`, help, user menu (avatar initials, name, **role**). Below 1024 px the user name, context meta and long sync text collapse |
| Sync pill | Always visible, about **this** device: «Онлайн · усе збережено», «Синхронізація…», «Очікує синхронізації (n)», «Офлайн · n зміни на пристрої», «Не надіслано · спробувати ще». Other devices' queues are shown in the tournament panels |
| Page head `.a-pagehead` | Breadcrumbs → overline with the tournament → h1 with the section (Head Bold 31, 25 below 1024) → meta row (status badge, context, updated time, autosave) → actions on the right. One accent button per view; a disabled main action says why underneath |
| Tournament tabs | `.v-tabs` as links: Налаштування · Заявки · Жеребкування · Результати · Протокол. The sidebar has no per-tournament items, so these tabs are the way between a tournament's screens |
| Lifecycle `.a-lifecycle` | Seven slanted segments with a word under each: done = blue + check, current = yellow (red when live) + bold + hidden «поточний стан» |
| Roles | Every role sees every section (all can view results, rating, calendar, news); actions are hidden or disabled by role. «Користувачі та ролі» is read-only for everyone but the director, so volunteers can see who to ask |

## Patterns

**Tables.** `.v-table.a-table`, 52 px rows (touch-friendly on tablets). Admin pattern from `components.md`: sticky first column and horizontal scroll inside `.v-table-wrap` (focusable region). Group rows inside `tbody` (`.a-group-row`) for «Поточні / Минулі» and for result rows grouped by device. Sortable headers are buttons with `aria-sort`. Selection: checkbox column + sticky blue bulk bar (`.a-bulkbar`) with the count and actions; selected rows get a blue bar, the row open in a drawer gets a yellow bar. Statuses are always badge words with icons. Long names wrap, never truncate.

**Drawers** (`.a-drawer`): record details beside the list (an application). Non-modal, 520 px, scrim behind, closes with Esc, × or the scrim; focus moves to the title. Sticky footer with the main action left and the destructive one right.

**Dialogs** (`.a-dialog`, native `<dialog>` + `showModal()`): title as a question, a bulleted list of consequences, then fields. Icon circle colour shows the kind (blue: primary, amber: warning, red: destructive). The confirming button repeats the verb from the title.

**Destructive and record-changing actions need a reason** where the docs require a trail, and the confirm button stays disabled until it is filled: reject application, correct result, resolve conflict, reopen tournament, roll back rating, redraw. Closing a tournament asks to confirm the paper protocol check (R-009). Bulk actions and swaps confirm with a toast that has «Скасувати».

**Autosave** (`.a-autosave`): forms have no «Зберегти» button. States: «Зберігаємо…», «Чернетку збережено о 14:28», «Немає звʼязку. Зміни збережено на цьому компʼютері…», «Не вдалося зберегти о 14:31 · Спробувати ще». Publishing is a separate, explicit step with a checklist.

**Undo**: toasts from `vfsb.css`, 8 s, pause on hover, «Скасувати» action, for: confirm/mark paid (single and bulk), swaps in the draw, saved corrections.

**Empty, loading, error.** Skeleton rows on first load only; refreshes keep old data. Errors keep the last data visible with «станом на 14:02» and a retry. Empty states say why and offer the next action. Each page's state board shows its own.

**Results cell states** (`.a-score`): saved (plain), corrected (value + «випр.» stacked), pending on a device (dashed orange + clock + «чекає», no number: the server doesn't know it), conflict (red frame + both values), playing (live dot + «грає»), not played (—), best game (bold on pale yellow). Every state has a word or shape besides colour, a `title` with the source, and screen-reader text.

**Private data** (`.a-private`): hatched panel with a lock, «Приватні дані · не публікуються» and who can see them. Public fields are listed separately with «зʼявляться на сайті після підтвердження».

**Review layer** (`.a-note`, violet dashed): open questions and developer notes. Not product UI.

## Open questions surfaced (not guessed)

| Question (`docs/open-questions.md`) | Where | Design |
|---|---|---|
| 1 Who registers | `tournament-edit`, `registrations`, `users` | «Хто подає заявку» setting, default one public form; «Подано: сам / представник клубу» column |
| 2 Who enters and corrects results | `index`, `results`, `users` | Judges enter and correct with a log (proposed default); matrix cells marked «?» |
| 4a, 8, 9, 11, 13 Final formats, ties, match length, finalists | `tournament-edit` | All are format settings; default = confirmed rules only |
| 5 Juniors and groups | `registrations` drawer | «Юніор» is a flag, not a group; groups are data |
| 15, 16 Lane draw method, withdrawals | `lane-draw` | Method is a setting; club separation off by default; withdrawn slot offers both options and does nothing on its own |
| Rating 1 Ties in the rating | `rating` | Shared place «7=» with a «Рівно» marker; tie rule is a championship setting |
| Rating 2, 4b, 5 Points below 33rd, configurable rating, preliminary rating | `rating` | Points table and «drop 2 worst» stored per championship; «Попередній» step is a switch |

## Decisions and deviations

- Lifecycle state names are a working proposal (`domain.md` lists steps only). «Розстановка» from the brief is replaced by the glossary term **«Жеребкування»**. «Завершено» = all games entered, waiting for the secretary to close (REQ-012 AC-3). «Відкрито повторно» appears after a judge reopens.
- The draw is shown for a tournament added to the dataset, **«Зимовий кубок ВФСБ», 12–13.12.2026, Запоріжжя, 12 lanes, 40 participants**, because 4 етап is still taking applications on 29.11.2026.
- The rating scenario: 2 етап was reopened on 28.11 (a typo in Ткаченко's game 5), closed again on 29.11, so a recalculation waits for approval. Points follow `rating-rules.md` (36, 34, 32, 30, 29, then −1).
- Staff names are fictional (Ганна Мороз, Оксана Левчук, Ліна Федорук, Петро Данилюк, judges В. Кузьменко, І. Ковтун, М. Тимошенко); mail addresses use the reserved `vfsb.example` domain.
- **Proposal, needs confirmation:** private data (birth date, contacts, guardian) is visible to administrator, chief secretary and director, and every view is logged. Not in the `domain.md` matrix.
- Results show the average under the total (one column) to keep 6 games, total and place visible next to the audit panel at 1440 px.
- No italic button in the editor: e-Ukraine ships no italics (`tokens/typography.md`).
- News cover photos never sit next to a named athlete: the lead and captions name no one (no consent for name–face pairing).

## Files

| File | What |
|---|---|
| `admin.css` | Admin layer, `.a-` prefix: admin tokens (sidebar, review layer), 47 extra mask icons (`.a-icon--*`), shell, page head, panels, KPI and bars, lists, admin tables, lifecycle, forms, drawer and dialog, results cells, audit trail, lane grid, rating diff, editor and previews, permissions matrix, private data, review layer, responsive, forced colours, print |
| `admin.js` | Mockup behaviour only: nav drawer, popovers, dialogs and drawer, notes switch, toasts with undo, bulk selection, lane swaps (drag, select-then-select), results cell → correction dialog |
| `*.html` | Static pages; load order `fonts.css → tokens.css → vfsb.css → admin.css`, `mockup.js` in `<head>` |

## Proposals for the shared library (`vfsb.css`)

`.a-drawer`, `.a-dialog` (+ consequences list), `.a-bulkbar`, `.a-autosave`, `.a-lifecycle`, `.a-private`, `.a-audit`, `.a-change` (old → new), `.a-progress` / `.a-stackbar` with legend, `.a-state` (status dot with shape), `.a-choice` cards, `.a-dropzone` + `.a-file`, `.a-numstep`, `.a-kv`, and the icons users, clipboard, lanes, external, upload, undo, eye, more, grip, swap, trash, copy, mail, tablet, smartphone, sliders, help, unlock, send, shuffle, print, file, x-circle, minus, arrow-up/down, key, user-plus, rotate-ccw, compare, globe, card. The lane app (`lane/`) likely needs the same sync and score-state pieces.
