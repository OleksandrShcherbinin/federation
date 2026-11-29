# Colour

> **Status: temporary theme, pending approval by the federation's leadership.** Every value lives in [`tokens.css`](tokens.css) (and the same values in [`tokens.json`](tokens.json) for React Native). Changing the brand means editing those two files only; components use semantic roles, never raw hex.

## Principles

1. **Modern blue and yellow.** The national colours, sharper and more saturated. Blue carries trust and the official record; yellow carries energy and the one main call to action per view.
2. **Data first.** Tables use neutrals. Colour appears in tables only for state (live, medals, rating change, highlighted row) and always alongside a word, number, icon or shape.
3. **Yellow is a fill, never text on light.** #FFD500 on white is 1.42:1. On light backgrounds yellow is used as a fill with night text on it (12.91:1). When text must look "yellow" on a light surface, it's amber `yellow-700` #7A5E00 (6.12:1).
4. **No information by colour alone.** WCAG 2.2 SC 1.4.1. See [state rules](#state-rules).
5. **Light by default, dark designed from the start.** Dark suits venues and evening viewing.

## Method

Contrast ratios use the WCAG 2.x relative luminance formula (sRGB channels linearised with the 0.04045 threshold, L = 0.2126 R + 0.7152 G + 0.0722 B, ratio = (L1 + 0.05) / (L2 + 0.05)). Values are **rounded down** to two decimals, so a pair shown as 4.50 really passes. They were computed by hand; `brand.html` recomputes every ratio it shows in the browser (`designs/assets/mockup.js`) and outlines any mismatch in red, as a check.

## Brand colours

| Name | Token | Hex | Main pairing | Contrast |
|---|---|---|---|---|
| VFSB blue | `--v-blue-700` | #0B3D91 | White text | 10.04 |
| VFSB yellow | `--v-yellow-400` | #FFD500 | Night text #0A1428 | 12.91 |
| Night navy | `--v-night-900` | #0A1428 | Dark theme background; text #EEF2F8 | 16.34 |
| Light surface | `--v-neutral-50` | #F5F7FA | Light theme background; text #151D2B | 15.74 |

Blue on yellow (and yellow on blue) is 7.06:1, so the two brand colours can carry text on each other in both directions.

## Scales

"On white" is against #FFFFFF, "on night" against #0A1428. AAA ≥ 7, AA ≥ 4.5 (body text), 3+ = large text (24 px, or 18.66 px bold) and UI component boundaries only, "–" = fill or decoration only.

### Blue

| Token | Hex | On white | On night | Use |
|---|---|---|---|---|
| blue-50 | #EDF2FB | 1.12 – | 16.34 AAA | Light: hover rows, selected surfaces, primary-subtle |
| blue-100 | #D6E2F7 | 1.30 – | 14.06 AAA | Light: header muted text (7.69 on blue-700) |
| blue-200 | #ADC4EE | 1.76 – | 10.41 AAA | Dark: link hover |
| blue-300 | #8FB0EA | 2.19 – | 8.36 AAA | Dark: links, primary as text |
| blue-400 | #5A84D4 | 3.69 3+ | 4.97 AA | Charts, decoration |
| blue-500 | #3565C2 | 5.53 AA | 3.31 3+ | Dark: primary fill (white text 5.53) |
| blue-600 | #1F4EA6 | 7.78 AAA | 2.35 – | Light: focus ring. Dark: primary hover |
| **blue-700** | **#0B3D91** | **10.04 AAA** | 1.82 – | **Brand.** Light: primary fill, links, header |
| blue-800 | #0A3074 | 12.44 AAA | 1.47 – | Light: primary hover |
| blue-900 | #0A2354 | 15.20 AAA | 1.20 – | Light: footer |

### Night (dark theme surfaces)

| Token | Hex | On white | On night | Use |
|---|---|---|---|---|
| night-950 | #071020 | 19.02 | 1.03 | Dark: sunken areas, footer |
| **night-900** | **#0A1428** | 18.36 | 1.00 | **Dark: page background** |
| night-800 | #101D36 | 16.78 | 1.09 | Dark: surface (cards, tables, header) |
| night-750 | #13213D | 15.99 | 1.14 | Dark: zebra rows |
| night-700 | #172846 | 14.70 | 1.24 | Dark: raised surface, toasts |
| night-600 | #24365A | 11.99 | 1.53 | Dark: dividers |
| night-400 | #6A7DA3 | 4.13 3+ | 4.43 3+ | Dark: input and control borders (4.05 on night-800) |

### Yellow

| Token | Hex | On white | On night | Use |
|---|---|---|---|---|
| yellow-50 | #FFFBE6 | 1.03 – | 17.65 AAA | Light: highlighted table row |
| yellow-100 | #FFF4CC | 1.10 – | 16.67 AAA | Light: warning and preliminary backgrounds |
| yellow-200 | #FFEA99 | 1.20 – | 15.28 AAA | Decoration |
| yellow-300 | #FFE066 | 1.30 – | 14.08 AAA | Dark: warning text, accent hover |
| **yellow-400** | **#FFD500** | 1.42 – | **12.91 AAA** | **Brand.** Accent fill; dark: focus ring, indicators, yellow text |
| yellow-500 | #E6BF00 | 1.77 – | 10.33 AAA | Light: accent hover (night text 10.33) |
| yellow-600 | #B39200 | 2.98 – | 6.14 AA | Decoration on light, icons on dark |
| yellow-700 | #7A5E00 | 6.12 AA | 2.99 – | Light: yellow-family text (warning, preliminary, "new" in rating) |
| yellow-800 | #5C4600 | 9.00 AAA | 2.03 – | Reserve |
| yellow-900 | #3D2F00 | 13.08 AAA | 1.40 – | Reserve |

### Neutral (cool, blue-tinted)

| Token | Hex | On white | On night | Use |
|---|---|---|---|---|
| neutral-0 | #FFFFFF | 1.00 | 18.36 AAA | Light: surface |
| **neutral-50** | **#F5F7FA** | 1.07 | 17.11 AAA | **Light: page background**, zebra rows |
| neutral-100 | #EBEEF3 | 1.16 | 15.78 AAA | Light: sunken (table header, segmented track, offline background) |
| neutral-200 | #DCE1E9 | 1.31 | 13.98 AAA | Light: dividers (decorative) |
| neutral-300 | #BEC6D3 | 1.72 | 10.67 AAA | Reserve |
| neutral-400 | #7D8AA0 | 3.49 3+ | 5.25 AA | Light: input and control borders (3.25 on #F5F7FA). Never text |
| neutral-500 | #5F6C82 | 5.31 AA | 3.45 3+ | Light: subtle text, placeholders (4.94 on #F5F7FA) |
| neutral-600 | #4C586C | 7.19 AAA | 2.55 – | Light: muted text, offline state |
| neutral-700 | #364152 | 10.32 AAA | 1.77 – | Reserve |
| neutral-800 | #232D3D | 13.86 AAA | 1.32 – | Reserve |
| **neutral-900** | **#151D2B** | **16.90 AAA** | 1.08 – | **Light: body text**, medal ink |
| neutral-950 | #0B111C | 18.89 | 1.02 | Reserve |

### Status hues

| Token | Hex | On white | On night | Role |
|---|---|---|---|---|
| green-700 | #12774A | 5.58 AA | 3.29 | Light: success, rating up |
| green-400 | #4CC38A | 2.21 | 8.28 AAA | Dark: success, rating up |
| red-700 | #B42318 | 6.57 AA | 2.79 | Light: error, rating down, danger button |
| red-600 | #D4241C | 5.16 AA | 3.55 | **Live** fill in both themes (white text 5.16) |
| red-500 | #FF5A4F | 3.07 | 5.97 AA | Dark: live as text (5.45 on night-800) |
| red-400 | #FF7A6E | 2.54 | 7.22 AAA | Dark: error, rating down, danger fill |
| orange-700 | #B54708 | 5.42 AA | 3.38 | Light: pending sync |
| orange-400 | #FFA25C | 1.98 | 9.24 AAA | Dark: pending sync |
| sky-700 | #0B6E99 | 5.66 AA | 3.23 | Light: info, corrected-result marker |
| sky-400 | #6CB4E8 | 2.25 | 8.15 AAA | Dark: info |

Subtle backgrounds for chips and alerts: light `green-100` #E6F4EC, `red-100` #FDECEA, `yellow-100` #FFF4CC, `sky-100` #E5F2F9, `orange-100` #FEF0E6, `neutral-100` #EBEEF3; dark `green-950` #0E2B26, `red-950` #3A1418, #33290A, `sky-950` #0C2740, `orange-950` #3A2410, `night-700` #172846.

## Semantic roles

Components read only these. Values per theme:

| Role (`--v-color-…`) | Light | Dark | Notes |
|---|---|---|---|
| `bg` | #F5F7FA | #0A1428 | Page |
| `surface` | #FFFFFF | #101D36 | Cards, tables, inputs |
| `surface-raised` | #FFFFFF + shadow | #172846 | Popovers, sticky bars |
| `surface-sunken` | #EBEEF3 | #071020 | Table header, tracks |
| `surface-hover` | #EDF2FB | #13284F | Row and control hover |
| `surface-zebra` | #F5F7FA | #13213D | Alternate rows |
| `surface-highlight` | #FFFBE6 | #2A2610 | Followed or searched athlete |
| `text` | #151D2B | #EEF2F8 | |
| `text-muted` | #4C586C | #A5B2C8 | Club names, meta |
| `text-subtle` | #5F6C82 | #8794AD | Placeholders, tertiary |
| `border` | #DCE1E9 | #24365A | Decorative dividers |
| `border-strong` | #7D8AA0 | #6A7DA3 | Inputs, controls (≥3:1) |
| `primary` | #0B3D91 | #3565C2 | Fills |
| `primary-hover` | #0A3074 | #1F4EA6 | |
| `primary-text` | #0B3D91 | #8FB0EA | Blue used as text or icon |
| `on-primary` | #FFFFFF | #FFFFFF | |
| `accent` / `on-accent` | #FFD500 / #0A1428 | #FFD500 / #0A1428 | One main action per view |
| `accent-text` | #7A5E00 | #FFD500 | "Yellow" text |
| `link` | #0B3D91 | #8FB0EA | Always underlined in body text |
| `focus` | #1F4EA6 | #FFD500 | 3 px outline, 2 px offset |
| `indicator` | #0B3D91 | #FFD500 | Selected tab, current page |
| `danger` / `on-danger` | #B42318 / #FFFFFF | #FF7A6E / #0A1428 | |
| `header-bg` / `header-text` | #0B3D91 / #FFFFFF | #101D36 / #EEF2F8 | Header focus ring is yellow in both themes |
| `footer-bg` | #0A2354 | #071020 | Footer muted text #A5B2C8 |

## Contrast of pairs that occur in the UI

### Light theme

| Pair | Ratio | Requirement |
|---|---|---|
| Text #151D2B on bg #F5F7FA | 15.74 | 4.5 |
| Text #151D2B on surface #FFFFFF | 16.90 | 4.5 |
| Muted #4C586C on bg | 6.70 | 4.5 |
| Subtle #5F6C82 on bg | 4.94 | 4.5 |
| Muted #4C586C on hover row #EDF2FB | 6.40 | 4.5 |
| White on primary #0B3D91 | 10.04 | 4.5 |
| Night #0A1428 on accent #FFD500 | 12.91 | 4.5 |
| Night #0A1428 on accent hover #E6BF00 | 10.33 | 4.5 |
| Amber #7A5E00 on white | 6.12 | 4.5 |
| Input border #7D8AA0 on white | 3.49 | 3 (SC 1.4.11) |
| Input border #7D8AA0 on #F5F7FA | 3.25 | 3 |
| Focus #1F4EA6 on white | 7.78 | 3 |
| Success #12774A on white / on #E6F4EC | 5.58 / 4.92 | 4.5 |
| Warning #7A5E00 on #FFF4CC | 5.56 | 4.5 |
| Error #B42318 on white / on #FDECEA | 6.57 / 5.74 | 4.5 |
| Info #0B6E99 on white / on #E5F2F9 | 5.66 / 4.96 | 4.5 |
| White on live #D4241C | 5.16 | 4.5 |
| Live #D4241C as text on white | 5.16 | 4.5 |
| Offline #4C586C on #EBEEF3 | 6.18 | 4.5 |
| Pending #B54708 on white / on #FEF0E6 | 5.42 / 4.86 | 4.5 |
| Final #0B3D91 on #EDF2FB | 8.94 | 4.5 |
| Header: white on #0B3D91 | 10.04 | 4.5 |
| Header: muted #D6E2F7 on #0B3D91 | 7.69 | 4.5 |
| Header: yellow indicator/focus on #0B3D91 | 7.06 | 3 |
| Footer: white / #A5B2C8 on #0A2354 | 15.20 / 7.09 | 4.5 |
| Avatar initials #0B3D91 on #EDF2FB | 8.94 | 4.5 |

### Dark theme

| Pair | Ratio | Requirement |
|---|---|---|
| Text #EEF2F8 on bg #0A1428 | 16.34 | 4.5 |
| Text on surface #101D36 / raised #172846 | 14.94 / 13.08 | 4.5 |
| Muted #A5B2C8 on bg / surface / raised | 8.57 / 7.83 / 6.86 | 4.5 |
| Subtle #8794AD on bg / surface / raised | 6.00 / 5.49 / 4.80 | 4.5 |
| Link #8FB0EA on bg / surface | 8.36 / 7.64 | 4.5 |
| White on primary #3565C2 / hover #1F4EA6 | 5.53 / 7.78 | 4.5 |
| Yellow #FFD500 on bg / surface | 12.91 / 11.80 | 4.5 |
| Input border #6A7DA3 on surface / raised / bg | 4.05 / 3.55 / 4.43 | 3 |
| Focus #FFD500 on bg | 12.91 | 3 |
| Success #4CC38A on bg / on #0E2B26 | 8.28 / 6.80 | 4.5 |
| Error #FF7A6E on bg / on #3A1418 | 7.22 / 6.38 | 4.5 |
| Night on error fill #FF7A6E | 7.22 | 4.5 |
| Warning #FFE066 on #33290A | 11.01 | 4.5 |
| Info #6CB4E8 on bg / on #0C2740 | 8.15 / 6.76 | 4.5 |
| Live #FF5A4F as text on surface / on #3A1418 | 5.45 / 5.27 | 4.5 |
| White on live fill #D4241C | 5.16 | 4.5 |
| Pending #FFA25C on bg / on #3A2410 | 9.24 / 7.34 | 4.5 |
| Offline #A5B2C8 on #172846 | 6.86 | 4.5 |
| Final #8FB0EA on #13284F | 6.62 | 4.5 |
| Text on highlight row #2A2610 | 13.51 | 4.5 |

### Medals (both themes)

| Medal | Fill | Number ink #151D2B on fill |
|---|---|---|
| Gold | #E8B10E | 8.63 |
| Silver | #C5CDD8 | 10.54 |
| Bronze | #D08A4E | 5.97 |

Gold is deliberately deeper and more orange than brand yellow, so a gold medal never reads as an accent button.

### Text over photographs

White text on photos sits on a navy scrim (`rgb(10 20 40 / α)`). Worst case is a pure white pixel under the scrim:

| Scrim opacity | White text, worst case |
|---|---|
| 60 % | 4.83 (minimum allowed) |
| 75 % | 8.24 (use behind body text) |

The hero gradients in `vfsb.css` keep every text area at 60 % or more.

## State rules

Colour is never the only signal. Each state has a word, and most have an icon or a shape too:

| State | Ukrainian label | Colour | Non-colour cue |
|---|---|---|---|
| Live | «Наживо» | Red fill, white text | Pulsing dot (static under reduced motion), slanted badge shape |
| Final / official | «Офіційно», «Офіційний рейтинг» | Blue fill | Check-in-circle icon |
| Preliminary | «Попередньо» | Amber on pale yellow | Clock icon, **dashed** border |
| Closed (locked) | «Закрито» | Neutral, strong border | Lock icon |
| Offline (device has no connection) | «Офлайн» | Slate | Crossed-cloud icon |
| Pending sync (saved on device, not on server) | «Очікує синхронізації», «На пристрої» | Orange | Sync or clock icon, **dashed** input border, count of waiting results |
| Saved | «Збережено» | Green | Check icon |
| Error | Plain-Ukrainian message saying how to fix it | Red | Alert icon, thicker border |
| Corrected result | «випр.» | Info blue | Text marker linking to the change log |
| Medal places 1–3 | Place number; screen readers hear «золото», «срібло», «бронза» | Metal fill | The number itself; podiums show the metal's name |
| Rating up / down / same / new | Number of places | Green / red / grey / amber | ▲ / ▼ / dash shape; «Новий» as a word |
| Highlighted row | — | Pale yellow | 4 px yellow bar at the row start |
| Just updated row | — | Brief yellow flash | Use alongside the "updated at" time; no flash under reduced motion |

Live and error are both red family by convention (live broadcast red). They never appear in the same component, and both always carry their word.

## Light and dark

- `:root` holds light values. Dark applies when `<html data-theme="dark">`, or when the OS prefers dark and the page hasn't set `data-theme="light"`.
- `.v-dark` and `.v-light` force a theme on any subtree (used by `brand.html` contrast tables; also available for dark sections in a light page).
- The header is brand blue in light and night surface in dark. The hero and toasts are fixed-dark components in both themes.
- Dark theme isn't an inversion: surfaces step up in lightness (bg → surface → raised) instead of relying on shadows; brand blue becomes a lighter text blue (#8FB0EA) and a brighter fill (#3565C2); focus and indicators switch to yellow.

## Swapping the brand later

When the federation approves a brand book:

1. Replace the primitive scales (`--v-blue-*`, `--v-yellow-*`, `--v-neutral-*`, `--v-night-*`) in `tokens.css` and `tokens.json`.
2. Re-check the semantic pairs in this file (`brand.html` flags mismatches automatically).
3. Components and pages need no changes.
