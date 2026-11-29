# Components

> **Status: temporary theme, pending approval by the federation's leadership.** Visual specs and CSS only. Component logic (fetching, refresh, offline queue, validation) belongs to the developers.

All components live in [`assets/vfsb.css`](assets/vfsb.css) and read [`tokens/tokens.css`](tokens/tokens.css). Live previews: [`brand/brand.html`](brand/brand.html), section «Компоненти».

## Conventions

| Topic | Rule |
|---|---|
| Load order | `tokens/fonts.css` → `tokens/tokens.css` → `assets/vfsb.css` |
| Naming | `.v-block`, `.v-block__part`, `.v-block--variant`. State: `.is-*` or ARIA attributes (`aria-current`, `aria-selected`, `aria-pressed`, `aria-invalid`, `aria-busy`, `aria-disabled`) |
| Colour | Only `--v-color-*` roles. Exceptions are marked in the CSS: toasts and the hero are fixed-dark by design |
| Breakpoints | Mobile first. 768 px (tablet), 1280 px (desktop), 1440 px (wide). Design at 360 px |
| Touch targets | ≥ 44 × 44 px everywhere (WCAG 2.2 AA needs 24 px; we use the stricter 44 px). Admin lane-side controls ≥ 56 px, score inputs 64 px |
| Focus | 3 px outline, 2 px offset, `--v-color-focus` (blue in light, yellow in dark and on blue chrome). Never removed |
| Motion | Only transform, opacity, colour. Everything stops or goes static under `prefers-reduced-motion` |
| Icons | `.v-icon .v-icon--{name}`: CSS mask, inherits `currentColor`, 24-grid, 2 px stroke. Always `aria-hidden="true"`; the meaning is in adjacent text or an `aria-label` |
| Numbers | Tabular figures (`.v-num`; automatic inside `.v-table`) |
| Hidden text | `.v-sr-only` for screen-reader-only labels («, золото», «Піднявся на») |
| React Native | Same token names in `tokens.json`; component specs below apply, CSS-only details (masks, `:has`) don't |

States every data view must design for: **loading, empty, error, offline, live, final**, plus long Ukrainian names and club names that wrap.

---

## Buttons `.v-btn`

**Anatomy:** container (2 px border, radius 8) · optional leading icon 20 px · label (e-Ukraine Bold 16) · optional trailing icon.

| Variant | Class | Light | Dark | Use |
|---|---|---|---|---|
| Accent | `--accent` | Yellow fill, night text | Same | The one main action per view: «Зареєструватися», «Дивитися наживо» |
| Primary | `--primary` | Blue #0B3D91, white | Blue #3565C2, white | Default strong action: «Зберегти» |
| Secondary | `--secondary` | Outline blue | Outline light blue | Second action: «Стартовий лист» |
| Ghost | `--ghost` | Blue text | Light blue text | Toolbars, low emphasis: «Протокол PDF» |
| Danger | `--danger` | Red fill, white | Coral fill, night | Destructive: «Закрити турнір», «Видалити» |
| On dark | `--on-dark` | White outline | Same | Over photos and blue chrome |

| Size | Class | Height | Padding | Text |
|---|---|---|---|---|
| Small | `--sm` | 36 (44 on touch screens) | 12 | 14 |
| Medium | default | 44 | 20 | 16 |
| Large | `--lg` | 52 | 24 | 18 |
| Admin | `--xl` | 56 | 24 | 18 |
| Icon only | `--icon` | 44 × 44 (56 with `--xl`) | 0 | needs `aria-label` |
| Full width | `--block` | | | Mobile forms |

**States:** default · hover (darker fill or tinted background) · active (moves 1 px down) · focus-visible (3 px ring) · disabled (`disabled` or `aria-disabled="true"`: grey fill and text; put the reason next to it, e.g. «Не можна закрити: бракує 5 ігор») · loading (`aria-busy="true"` + `.v-spinner`, keep the label: «Зберігаємо…»).

**Rules:** label is a verb in the infinitive or imperative («Зберегти», «Додати учасника»); one accent button per view; destructive actions confirm in a dialog that names what will happen.

## Links

- `.v-link`: in-text link, always underlined (1 px, 2 px on hover), weight 500.
- `.v-link-more`: standalone «Усі результати →», 44 px tall, underline on hover, arrow nudges 3 px.
- Visited state isn't styled differently (navigation-heavy app).

## Badges `.v-badge`

Non-interactive status labels. 24 px tall (32 with `--lg`), 12 px bold uppercase, +0.06 em, radius 4. Optional 14 px icon or `.v-live-dot`. `--slant` cuts the ends at the emblem's slant (used for «Наживо» and hero labels).

| Badge | Class | Label | Cue besides colour |
|---|---|---|---|
| Live | `--live` | «Наживо» | Pulsing dot (static under reduced motion) |
| Final / official | `--final` | «Офіційно» | Check-circle icon |
| Preliminary | `--preliminary` | «Попередньо» | Clock icon, dashed border |
| Closed | `--locked` | «Закрито» | Lock icon |
| Offline | `--offline` | «Офлайн» | Crossed-cloud icon |
| Pending sync | `--pending` | «Очікує синхронізації» | Sync icon |
| Success / warning / error / info | `--success` … | Short word | Icon |
| Accent, primary, outline | `--accent`, `--primary`, `--outline` | Category labels («Новини») | — |

`.v-live-dot` can stand alone (e.g. inside a tab label). Its ring animates `transform` and `opacity` only, 1.6 s loop.

## Chips `.v-chip`

Interactive filters (club, category, group, season). 36 px visual height with an invisible hit area to 44 px, pill radius, 14 px Medium. Toggle with `aria-pressed`; selected = blue fill, white text, check icon. Optional count `.v-chip__count`. Group them in `role="group"` with an `aria-label`. On phones, a chip row scrolls horizontally rather than wrapping to more than two lines.

## Cards `.v-card`

**Anatomy:** optional media (`__media`, default 16:9, `object-position` via `--v-media-pos`) · body (`__body`, padding 16, 20 from 768) · title (`__title`, 20/28 bold, wraps) · meta row (`__meta`, 14 px, icons 16) · optional footer (`__footer`, divider above).

| Variant | Class | Use |
|---|---|---|
| Default | — | 1 px border, radius 12 |
| Raised | `--raised` | Shadow instead of border |
| Flat | `--flat` | Sunken background, nested content |
| Interactive | `--interactive` + `.v-card__link` on the title link | Whole card clickable (stretched link); lifts 2 px and gains shadow on hover; focus ring on the card via `:focus-within`. Footer buttons stay separately clickable |

**Tournament card** (`.v-event` inside a card): date block `.v-date` (64 px wide, blue, day in Head Bold 28, month abbreviation uppercase 12: «ВЕР», «ЖОВТ») · status badge · title · meta (dates, city, participants or winner). A 6 px edge on the left shows status: `--live` red, `--upcoming` yellow, `--final` blue (always with the badge word).

**States:** loading = skeleton card (`.v-skeleton--rect` + two text lines) · no image = media area omitted, not a grey placeholder · long title = wraps to 3 lines max on cards, full title on the detail page.

## Data tables `.v-table`

The most important component: results, rating, start lists, protocols.

### Responsive strategy (deliberate choice)

| Context | Pattern | Why |
|---|---|---|
| **Public results and rating** (fans and athletes on phones) | **Priority columns + disclosure.** At 360 px show place, athlete (name + club), total (with average below it). Game scores move into a «Ігри» disclosure (`<details class="v-games">`) inside the name cell. From 768 px all columns appear. Wrapper `.v-table-wrap--page`: no horizontal scroll, header sticks under the site header | US-03: "at 360 px the table reads without horizontal page scrolling. Place, name and total stay fixed, and individual games expand on tap." Horizontal scrolling on a phone at a venue hides the totals people came for |
| **Admin grids, protocols, archives** (wide, dense, used on tablets and desktop) | **Sticky first column(s) + horizontal scroll.** Wrapper `.v-table-wrap` with `tabindex="0"`, `role="region"` and an `aria-label`; `.v-table--sticky-col` or `--sticky-2` (place + name); set `--v-table-max-h` so the header sticks inside the scroller | Secretaries need every column at once and compare across games; the name must stay visible while scrolling |
| Very narrow lists (start list on a phone) | Stacked rows (cards) | When even priority columns don't fit, e.g. lane + shift + name + club |

### Anatomy

| Part | Spec |
|---|---|
| Header row | Sunken background, 12 px bold uppercase muted, 40 px tall, 2 px strong bottom border, sticky |
| Row | Min height 56 px (`--compact`: 40 px); 1 px divider; optional zebra (`--zebra`) |
| Cell padding | 10 × 8 px on phones, 10 × 12 px from 768 |
| Place `.v-col-place` | 56 px fixed, centred. Places 1–3: `.v-medal` (28 px metal disc with the number; screen readers get «, золото» etc.). From 4: `.v-place` |
| Athlete `.v-athlete` | Name bold 16 (link to the athlete page), club muted 14 on the next line. Wraps, never truncates |
| Numbers `.is-num` | Right-aligned, tabular, no wrap. Total `.is-total` bold 18. Game scores `.v-col-game` 14 px |
| Average on phones `.v-sub-num` | Under the total, muted 14, «сер. 222,50»; hidden from 768 where the column shows |
| Rating change `.v-delta` | ▲ / ▼ shape + number (green / red), dash for none, «Новий» word for new entries; visually hidden «Піднявся на» / «Опустився на» |
| Corrected value `.v-corrected` | «випр.» marker after the number, info blue, links to the change log, `title` with date, old → new value and reason |
| Best game `.is-best` | Bold + pale yellow cell; visually hidden «найкраща гра етапу» |
| Missing game `.is-missing` | «—» in subtle colour + hidden «ще не зіграна» |
| Meta row `.v-table-meta` | Above the table: status badge (live / preliminary / official), context («Кваліфікація · гра 6 з 6», «Після 6 етапу з 7»), `.v-updated` time |

### States

| State | Treatment |
|---|---|
| Loading (first load) | 8 skeleton rows (`.v-skeleton--row`), header visible, `aria-busy="true"` on the wrapper |
| Refreshing (every 60 s) | No skeleton, no spinner over the table. Update `.v-updated` time; changed rows get `.is-updated` (2.4 s pale-yellow fade; none under reduced motion) |
| Before the tournament | Not an empty table: `.v-empty` «Результатів ще немає» with the start time, plus the participants list and shift schedule (US-03) |
| No search match | `.v-empty` «Нікого не знайдено за запитом „Коваль“» + «Скинути фільтри» |
| Data unavailable | `.v-alert--warning` above the table: «Не вдалося оновити. Показано результати станом на 14:32.» Keep the last table visible |
| Offline (public) | Same as unavailable, with `.v-badge--offline` in the meta row |
| Live | Meta row: `.v-badge--live` + game counter + updated time; incomplete rows show «зіграно 4 з 6» under the club |
| Preliminary | `.v-badge--preliminary` «Попередньо» + `.v-alert--warning` explaining when it becomes official |
| Final | `.v-badge--final` «Офіційно» + date and time of publication; corrections show `.v-corrected` |
| Followed / searched athlete | `tr.is-highlight`: pale yellow row + 4 px yellow bar |
| Long names | Wrap within the name cell; row grows; numbers stay vertically centred |

### Print

Protocols and start lists print in black on white, all columns visible, no sticky headers, no chrome (`@media print` in `vfsb.css`).

## Tabs `.v-tabs` / `.v-tab`

48 px tall, 15 px bold, muted when inactive. Selected: text colour + 4 px slanted indicator bar (`--v-color-indicator`: blue in light, yellow in dark) plus `aria-selected="true"`. Tab lists scroll horizontally on phones (no wrapping, no scrollbar). Use `role="tablist"`/`tab` for in-page panels and `aria-current="page"` when tabs are links. Badges inside tabs: small «Наживо».

## Segmented control `.v-segmented`

Radio group for 2–4 mutually exclusive views: «Чоловіки / Жінки / Юніори», «Таблиця / Сітка». Track: sunken, radius 8, 4 px padding. Option: 44 px, 15 px bold. Selected: surface fill, primary text, shadow and a 3 px indicator line at the bottom. Native radios (keyboard arrows work), focus ring on the visible option. `--block` stretches options to full width on phones.

## Forms

| Part | Class | Spec |
|---|---|---|
| Field wrapper | `.v-field` | Label, control, hint, error stacked with 6 px gaps |
| Label | `.v-label` | 15/20 Medium, always visible (never placeholder-only). Required: red asterisk + «* обовʼязкові поля» legend at the form top |
| Text input | `.v-input` | 48 px, 1.5 px border `border-strong` (3.49:1), radius 8, 16 px text (no iOS zoom) |
| Select | `.v-select` in `.v-select-wrap` | Same box, chevron via mask (theme-aware) |
| Textarea | `.v-textarea` | Min 120 px, vertical resize |
| Search | `.v-input-icon` | Leading 20 px icon, 44 px left padding |
| Checkbox / radio | `.v-check` | Native control 22 px, `accent-color` primary, 44 px row, label clickable |
| Hint | `.v-hint` | 14 px muted, linked with `aria-describedby` |
| Error | `.v-error-text` | 14 px Medium red + alert icon; field gets `aria-invalid="true"` and a 2 px red border |

**States:** default · hover (darker border) · focus (primary border + 3 px focus ring) · invalid · disabled (grey fill, not focusable) · read-only (sunken fill, focusable, copyable).

**Error messages** are plain Ukrainian, say what's wrong and how to fix it, and keep the user's input: «Такої дати не існує. Введіть у форматі ДД.ММ.РРРР, наприклад 15.09.2010.» Validate on blur and on submit, not on every keystroke. On submit with errors, focus the first invalid field and show a summary alert at the top for long forms.

**Private data:** birth date and contacts are collected but never public; the hint under those fields says who sees them.

## Score entry (admin, lane-side) `.v-score-field` / `.v-score-input`

For the chief secretary or a judge entering results on a phone beside the lanes, under alley lighting, on weak Wi-Fi, in a hurry.

**Anatomy:** label «Гра 4» (14 bold muted) · input 64 px tall, 32 px bold tabular, centred, 2 px border · status line (16 px icon + 14 px bold word).

**Markup:** `<input class="v-score-input" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="next">`, which opens the numeric keypad on iOS and Android. Don't use `type="number"` (spinners, locale quirks, scroll-wheel changes). When the screen draws its own keypad (the lane-side entry in `admin/lane/`), set `inputmode="none"` instead, so the system keyboard doesn't open on top of it.

| State | Wrapper class | Border | Status line |
|---|---|---|---|
| Empty | — | Strong grey | — |
| Focused | — | Primary + 3 px focus ring | — |
| Saved on server | `is-saved` | Green | ✓ «Збережено» |
| Saved on device only | `is-pending` | Orange, **dashed** | Clock «На пристрої» |
| Invalid | `is-error` | Red, 3 px | Alert «Від 0 до 300» + an alert below with the full message |

**Layout:** `.v-score-grid`: 3 columns on phones (two rows for 6 games), 6 columns from 768. Save button `.v-btn--xl` full width at the bottom, within thumb reach. Header shows lane, shift, athlete and the `.v-sync` pill.

**Offline:** an `.v-alert--offline` banner at the top while there's no connection: «Немає звʼязку. Результати зберігаються на цьому пристрої й надішлються самі, щойно зʼявиться інтернет.» The `.v-sync` pill shows the count of waiting results. Duplicate entry for the same game is blocked with a warning naming the existing value.

## Alerts `.v-alert`

**Anatomy:** 24 px icon · title (bold) · text (14 on phones, 16 from 768) · optional actions · optional close button (44 px). 4 px left border in the status colour on a subtle background; body text stays in the normal text colour.

Variants: `--info`, `--success`, `--warning`, `--error`, `--offline`, `--pending`, `--live`. `--banner` makes it full-width under the header (offline mode, tournament closed). Use `role="alert"` only for errors that need immediate attention; `role="status"` otherwise.

## Toasts `.v-toast`

Short confirmations that don't block work: «Гру 4 збережено · Скасувати». Fixed-dark in both themes (night-700 with a border), 56 px min height, icon colour by status, optional action button (44 px). Region `.v-toast-region` at the bottom centre above the safe area, `role="status" aria-live="polite"`. Show for 5 s, pause on hover or focus, never auto-dismiss a toast with an action in under 5 s. Errors that block work go in an alert, not a toast.

## Header and navigation

**Site header `.v-header`:** sticky, 56 px on phones, 72 px from 1280. Light theme: brand blue with white text; dark: night surface with a bottom border. Focus ring is yellow inside the header in both themes.

| Part | Phone (360) | Tablet (768) | Desktop (1280+) |
|---|---|---|---|
| Brand `.v-brand` | Mark 40 px + «ВФСБ» | + full name in two lines, 12 px, after a slanted yellow divider | Mark 48 px |
| Navigation | Burger → full-screen menu | Burger | Inline `.v-nav`: Календар · Результати · Рейтинг · Клуби · Новини · Фото |
| Actions | Language «УКР / ENG» (public site only), search icon | Same | Same |

Current page: `aria-current="page"` + 4 px slanted yellow bar at the bottom of the nav item. Calendar, results and rating must be one tap from any page (US-07: within 3 clicks of home).

**Burger menu `.v-menu`:** `<details>` + `<summary class="v-burger" aria-label="Меню">`, so it works without JavaScript. Panel `.v-menu__panel` covers the screen under the header; links are 56 px tall, Head Bold 20, with a chevron; current page in blue with a 6 px bar on the left. Production can upgrade it to a button with `aria-expanded` and close-on-Escape.

**Bottom navigation `.v-bottom-nav`:** for the mobile app and the admin area on phones. 64 px + safe area, 3–5 items, 24 px icon over a 12 px bold label, current item in primary text colour with a slanted indicator on top. `.v-bottom-nav__badge` shows a count (for example results waiting to sync). Hidden from 1280 px. Leave space at the page bottom so content isn't covered.

## Footer `.v-footer`

Blue-900 (light) or night-950 (dark), white text, optional `.v-lanes` texture. Grid of columns (brand + one-line description, Змагання, Федерація, a live-now block) that collapse to one column on phones. Bottom bar: © 2005–2026 ВФСБ, privacy link, and the **font attribution** required by CC BY 4.0.

## Hero `.v-hero`

Photo + navy scrim + white text. Fixed-dark in both themes.

| | Phone | From 768 |
|---|---|---|
| Height | `clamp(440px, 76vh, 680px)` | same |
| Scrim | Vertical: 10 % at the top, 60 % from 32 % down, 94 % at the bottom | Horizontal: 94 % at the left edge, 80 % at 40 %, fading out to the right |
| Text | At the bottom | Left, max 40 rem wide |
| Photo position | `--v-hero-pos` | `--v-hero-pos-md` |

Text always sits where the scrim is ≥ 60 % (white text ≥ 4.83:1 even over a white pixel). `--cut` slants the bottom edge (32 px on phones, 64 px from 768). Contents: badges (slanted «Наживо», category), title (`.v-hero__title`, display size; `<em>` turns a word yellow), lead, meta (dates, city with yellow icons), up to two buttons (accent + on-dark). Hero image: `fetchpriority="high"`, WebP/AVIF, `srcset` up to 1600 px wide; it's the LCP element.

`.v-pagehead` is the compact inner-page header without a photo (brand-blue band, overline in yellow, h1).

## Stats `.v-stat` and scoreboard `.v-scoreboard`

**Stat tile:** label (12 uppercase muted) · value (Head Bold 39→61, tabular, no wrap) · optional unit («з 288») · meta line (14 muted, may include `.v-delta`). Small slanted yellow tab at the top right. Variants `--accent` (yellow, night text) and `--primary` (blue, white text); use at most one coloured tile per row.

**Scoreboard:** one huge number (Head Bold 64→120) with an uppercase label above and context below: «Найкраща гра етапу · 279 · Євген Поліщук». `.is-perfect` (300 game) uses the accent text colour.

## Avatar `.v-avatar`

Circle, sizes 24 / 32 / 40 / 56 / 96 (`--xs` … `--xl`). Photo with `object-fit: cover` and `--v-avatar-pos` (default 50 % 22 %, face in the upper third); fallback initials (2 letters, uppercase, bold, primary text on primary-subtle). `--club` is a rounded square for club crests. `--ring` adds a yellow ring (selected, national team). Decorative avatars next to a name get `alt=""`.

## Pagination `.v-pagination`

Phones: «‹» · «2 з 12» · «›» (44 px targets, labels «Попередня» / «Наступна» for screen readers). From 768: numbered pages, current page as a blue square with `aria-current="page"`, ellipsis for gaps. Prefer «Показати ще» (load more) for news lists and full tables for results; pagination is for archives.

## Skeleton `.v-skeleton`

Sunken blocks with a 1.4 s shimmer (static under reduced motion). Shapes: `--text` (width via `--v-skeleton-w`), `--title`, `--circle`, `--rect` (aspect ratio via `--v-skeleton-ratio`), `--row` (56 px table row). The container gets `aria-busy="true"` and a hidden «Завантаження…». Use only for the first load, at most a few seconds; refreshes keep the old content visible.

## Empty state `.v-empty`

Dashed border card, centred: illustration (lane arrows and ball, 120 px, primary colour with the centre arrow in yellow) · title · one or two sentences on why it's empty and what happens next · up to two actions. Examples: «Результатів ще немає» (tournament not started), «Нікого не знайдено» (search), «Новин поки немає» (new club page).

## Status helpers

| Helper | Class | Spec |
|---|---|---|
| Sync pill | `.v-sync--saved / --pending / --offline / --syncing / --error` | 32 px pill, icon + word + optional count bubble. Lives in the admin header at all times |
| Updated time | `.v-updated` | Clock icon + «Оновлено о 14:32:05» (time in text colour, tabular) + optional «автооновлення кожні 60 с» |
| Corrected value | `.v-corrected` | «випр.» link to the change log entry |

These carry the platform's trust principle: every public table says when it was updated and whether it's live, preliminary or official, and corrections are visible.

## Graphic language

| Element | Class | Spec |
|---|---|---|
| Speed bars | `.v-speed` > 3 × `<i>` | Parallelograms at the emblem's slant (0.375), widths 6h / 2.2h / 1h, gap 0.5h; height `--v-speed-h` (default 12 px); colour `--v-speed-color` (default accent). `--reverse` flips direction. Decorative: `aria-hidden="true"` |
| Section tick | `.v-tick` on a heading | Small slanted yellow bar before the text |
| Slanted edge | `.v-slant-bottom`, `.v-hero--cut` | 32 px diagonal cut at the bottom of a section |
| Lane boards | `.v-lanes` (`--light` for light backgrounds) | 1 px lines every 22 px at 5 % opacity, for footers and empty areas |
| Lane arrows | inline SVG (see `brand.html`) | Seven arrows in a V like a real lane, centre arrow yellow |
| 300 | watermark | Outline numerals, yellow at 35 %, only in heroes and event splash screens, never behind tables |

Keep them restrained: at most one decorative element per viewport, never behind data.

## Utilities

`.v-container` (max 1280 + gutters 16/24/32), `.v-section` (vertical padding 48/64/80), `.v-stack` (`--xs`…`--xl`), `.v-cluster`, `.v-grid` (`--v-grid-min`), `.v-section-head`, `.v-hide-sm` (hidden below 768), `.v-only-sm` (hidden from 768), `.v-hide-md` (hidden below 1280), `.v-sr-only`, `.v-num`, `.v-upper`, `.v-truncate`, `.v-wrap-anywhere`, `.v-surface`, `.v-mt-*`.

## Accessibility checklist per component

- Contrast pairs come from [colour.md](tokens/colour.md); don't introduce new pairs without checking them.
- Every state has a word; icons and colour support it.
- Targets ≥ 44 px (56 px for admin entry).
- Visible focus on every interactive element, including table scroll regions (`tabindex="0"`).
- Tables: `<caption>` (can be visually hidden), `scope="col"` on headers, abbreviations in `<abbr title>` («Г1» = «Гра 1», «Сер.» = «Середній бал»).
- `prefers-reduced-motion`: no pulse, shimmer, flash, lift or slide.
- `forced-colors`: icons, dots, deltas and indicators switch to system colours (`vfsb.css` section 24).
