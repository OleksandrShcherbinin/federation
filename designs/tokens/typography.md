# Typography

> **Status: temporary theme, pending approval by the federation's leadership.** Font choice was settled with the product owner; the scale and rules below are proposals.

## Families

| Family | Role | Weights used | Files (`designs/assets/fonts/`) |
|---|---|---|---|
| **e-Ukraine Head** | Display: h1, h2, hero titles, big numbers (scores, stat tiles), logo ring text and wordmark | Medium 500, Bold 700 | `e-UkraineHead-Medium.woff2`, `e-UkraineHead-Bold.woff2` |
| **e-Ukraine** | Text and UI: body, h3 and below, buttons, forms, tables, navigation | Regular 400, Medium 500, Bold 700 | `e-Ukraine-Regular.woff2`, `e-Ukraine-Medium.woff2`, `e-Ukraine-Bold.woff2` |

### Why e-Ukraine

- It's Ukraine's state typeface, used across government digital services. For a national federation it signals "official" without looking bureaucratic, and it carries no association with a Russian foundry.
- Full Ukrainian support. The product owner checked the files: і ї є ґ, the modifier-letter apostrophe ʼ (U+02BC), № and ₴ are present in every weight we ship.
- OpenType features confirmed in the files: `tnum` (tabular figures), `case` (case-sensitive punctuation), stylistic sets `ss01`–`ss08`.
- A text family and a matching head family: one design language, two voices.

Not verified by me: whether **e-Ukraine Head** (not only e-Ukraine) carries `tnum`. Big numbers use `font-variant-numeric: tabular-nums`; if Head has no tabular figures, the browser silently ignores it. Check by rendering `111` above `000` in Head Bold. If they differ in width, set live-updating scoreboard numbers in e-Ukraine Bold instead.

### Licence and attribution

e-Ukraine and e-Ukraine Head are published under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. The licence text is in `designs/assets/fonts/LICENSE-e-Ukraine-CC-BY-4.0.txt`.

CC BY 4.0 requires attribution when the fonts are shared, and the website shares them as downloadable web fonts:

- credit the creator, link the licence, and say the files were modified (we subsetted them);
- website footer, already in the footer component: «Шрифти e-Ukraine та e-Ukraine Head, Мінцифри України, ліцензія CC BY 4.0», linking to the official page and to the licence;
- mobile app: the same line on the "Про застосунок" screen;
- repository: keep the licence file next to the fonts.

Sources: Wikipedia credits Dmytro Rastvortsev at the Fedoriv agency (2019) as the designer and points to the Ministry of Digital Transformation's page [thedigital.gov.ua/fonts](https://thedigital.gov.ua/fonts) as the source of the CC BY 4.0 terms. I couldn't open the Ministry's page to confirm the exact credit line it asks for. **Before launch, copy the attribution wording from the official download page.**

## Files, weight and loading

| File | Size (approx.) |
|---|---|
| e-Ukraine Regular | 26–31 KB |
| e-Ukraine Medium | 26–31 KB |
| e-Ukraine Bold | 26–31 KB |
| e-Ukraine Head Medium | 26–31 KB |
| e-Ukraine Head Bold | 26–31 KB |
| **All five** | **about 140 KB** |

Sizes are as reported after subsetting to WOFF2. Measure the final files before release.

Budget per page: a browser downloads a face only if text on the page uses it.

| Page | Faces used | Approx. font weight |
|---|---|---|
| Tournament results (Lighthouse target ≥ 80) | e-Ukraine Regular, Bold; Head Bold | about 85 KB |
| Home | Regular, Medium, Bold; Head Bold | about 115 KB |
| Admin result entry | Regular, Bold | about 57 KB, then cached |

Loading rules:

- Self-host as WOFF2, `font-display: swap` (in [`fonts.css`](fonts.css)).
- Preload at most two faces: e-Ukraine Regular and the face used in the largest above-the-fold text (Head Bold on pages with a hero, e-Ukraine Bold on the results page).
- Cache fonts for a year with hashed file names.
- Don't load Head Medium unless a design actually uses it; it's in the set for long display lines that look too heavy in Bold.
- Fallback stack: `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`. To reduce layout shift during swap, add a metric-matched fallback `@font-face` (`size-adjust`, `ascent-override`) once the real metrics are measured. Not done yet: I couldn't read the font metrics without tooling.
- **React Native can't load WOFF2.** The app needs the TTF or OTF originals from the official source, registered per weight (`tokens.json` → `font.nativeFamily`).

## Type scale

Modular scale with ratio 1.25 (major third) on a 16 px base. Headings are fluid: they grow from the 360 px value to the desktop value with `clamp()`. Body text never goes below 16 px.

| Token / class | Family, weight | Mobile (360) | Desktop (≥1280) | Line height | Use |
|---|---|---|---|---|---|
| `--v-fs-display` `.v-display` | Head 700 | 40 | 76 | 1.05 | Hero titles, event names on splash screens |
| `--v-fs-h1` `h1` | Head 700 | 31 | 49 | 1.2 | Page title |
| `--v-fs-h2` `h2` | Head 700 | 25 | 39 | 1.2 | Section |
| `--v-fs-h3` `h3` | e-Ukraine 700 | 20 | 25 | 1.3 | Subsection, card group |
| `h4` | e-Ukraine 700 | 20 | 20 | 28 px | Card title, table title |
| `.v-lead` | 400 | 18 | 18 | 28 px | Intro paragraph |
| body | 400 | 16 | 16 (18 in `.v-prose` from 768) | 24 px | Body, table cells |
| `.v-small` | 400 | 14 | 14 | 20 px | Club names, meta, game scores in tables |
| `.v-overline`, badges | 700, uppercase, +0.08 em | 12 | 12 | 16 px | Short labels only |
| `--v-fs-stat` `.v-stat__value` | Head 700, tabular | 39 | 61 | 1.05 | Stat tiles |
| `--v-fs-score` `.v-score` | Head 700, tabular | 64 | 120 | 1.0 | Scoreboard numbers: 279, 1 279, 300 |
| `.v-score-input` | e-Ukraine 700, tabular | 32 | 32 | 1.0 | Admin score entry |

Fixed steps available as tokens: 12, 14, 16, 18, 20, 25, 31, 39, 49, 61, 76, 96, 120 px (`--v-text-xs` … `--v-text-8xl`).

12 px is allowed only for uppercase labels, badges and the bottom navigation labels (always next to an icon). It's never the only place essential information appears.

## Figures

- **Tabular figures everywhere numbers are compared or updated**: scores, series totals, averages, places, rating points, times, dates, counts. Class `.v-num`, or `font-variant-numeric: tabular-nums lining-nums`. `.v-table` applies it to the whole table.
- Right-align numeric columns (`.is-num`) so units, tens and hundreds line up. Centre the place column.
- Live updates then change digits without shifting the row.
- Don't use proportional figures in tables, even for a single column.

## Numbers, dates and times (Ukrainian conventions)

| What | Format | Example |
|---|---|---|
| Score | Integer 0–300 | 279 |
| Series total, 4+ digits | Group with a no-break space | 1 314 |
| Average | Decimal **comma**, two decimals | 219,00 · 214,50 |
| Rating change | Arrow shape + number; true minus sign if a sign is shown | ▲ 3 · ▼ 2 · −2 |
| Date in tables and forms | DD.MM.YYYY | 15.09.2026 |
| Date in prose | Day, month name, year | 15 вересня 2026 року |
| Date range | En dash, no spaces | 15–16.09.2026 |
| Time | 24-hour, colon | 18:30 · 14:32:05 |
| Units | No-break space between number and unit | 60 с · 6 ігор · 25 мм |
| Numero | № with a space | № 7 |

In code, format with `Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })` for averages and `Intl.DateTimeFormat('uk-UA', …)` for dates. I expect `uk-UA` to give a decimal comma and a space as the group separator, but haven't run it in each target browser. **Check Chrome, Safari iOS, Samsung Internet and Firefox give identical output**, and fix the format in one shared helper if they don't. The backend should send raw numbers and ISO dates; formatting belongs to the client.

## Ukrainian typography rules

- **Quotes:** «ялинки» for primary quotes and club or event names in running text; „лапки“ for quotes inside quotes. Never straight `"` quotes.
- **Apostrophe:** ʼ (U+02BC, modifier letter apostrophe) in words: Марʼяна, обʼєкт, звʼязок, імʼя. Not `'` (U+0027) or `` ` ``. U+2019 ’ is a common typographic alternative; pick one for the product and normalise user input (names typed with `'` are stored and displayed with ʼ, and search matches either).
- **Dashes:** em dash — with spaces between parts of a sentence; en dash – without spaces in ranges (0–300, 15–16.09.2026); hyphen only inside words (Задорожна-Коваленко).
- **Minus:** − (U+2212) for negative values.
- **Abbreviations:** м. Київ, обл., вул., № 7. Keep the abbreviation and what follows together with a no-break space.
- **Capitals:** sentence case for headings, buttons and navigation (Ukrainian doesn't use title case). Uppercase only for short labels, with +0.08 em tracking and `font-feature-settings: "case"`.
- **Language tag:** `<html lang="uk">` on Ukrainian pages and `lang="en"` on the English version, so screen readers pronounce correctly and `hyphens: auto` uses the right dictionary.

## Long names and wrapping

Ukrainian full names and club names get long: «Олександра-Вікторія Задорожна-Коваленко», «Спортивний клуб „Запорізька Січ“». Rules:

- Never truncate an athlete's name or a club name in results, rating or start lists. Wrap.
- `.v-athlete__name` and `.v-athlete__club` use `overflow-wrap: anywhere` and `hyphens: auto` (with `lang="uk"`), so a hyphenated double surname breaks at its hyphen first.
- Name first line bold 16, club second line muted 14; a wrapped row grows taller and stays aligned to the middle.
- Truncation with an ellipsis is acceptable only in navigation chrome (tabs, breadcrumbs), and the full text must be available.

## Line length and spacing

- Prose (news, regulations): 60–70 characters per line (`--v-measure: 68ch`), line height 1.65 on mobile and 1.7 at 18 px on desktop.
- Paragraph spacing 1 em; headings in prose get 1.4–1.6 em above.
- `text-wrap: balance` on headings (progressive enhancement; ignored by older browsers).

## Don'ts

- Don't use a third typeface. System fonts appear only as the loading fallback.
- Don't use Head for body text or tables; it's tuned for large sizes.
- Don't set body text below 16 px, or any text below 12 px.
- Don't letter-space lowercase text.
- Don't use yellow #FFD500 for text on light backgrounds.
- Don't fake bold or italic: only the shipped weights exist, and there are no italics. Use weight or colour for emphasis.
