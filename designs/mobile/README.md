# VFSB mobile app: key screens

> **Status: later phase, temporary theme.** The mobile app comes after the website and the competition system ([product.md](../../docs/product.md)). These screens fix its design language now so that the website and the app share one system. Colours, type and spacing come from [`tokens/tokens.json`](../tokens/tokens.json); nothing here introduces new colour pairs.

Open [`index.html`](index.html) for the overview: every screen in a phone frame, light and dark pairs, states, and the app icon. Serve the `designs/` folder over HTTP (`python3 -m http.server`) so fonts load inside the frames.

## Files

| File | What it is |
|---|---|
| `index.html` | Presentation: navigation map, 9 screens with numbered interaction notes, light/dark pairs, states, app icon on a home screen and at iOS/Android sizes |
| `screens/*.html` | One file per screen, exactly 390 × 844 CSS px (iPhone 12–14 class). Usable as specs |
| `app.css` | Mobile styles, prefix `.m-`. Reuses `vfsb.css` components (`v-badge`, `v-medal`, `v-segmented`, `v-bottom-nav`, `v-stat`, `v-date`, `v-avatar`, `v-delta`, `v-btn`, `v-chip`) |
| `app.js` | Review helper only: iframe detection, `?state=` / `?tab=` / `?group=` / `?step=` / `?scroll=`, toggles |

Screen parameters (for review links and the index): `live.html?state=refreshing|offline`, `live.html?group=women`, `rating.html?state=picker`, `notifications.html?tab=settings`, `calendar.html?tab=done`, `onboarding.html?step=2`, any screen `?scroll=600`, and `?theme=light|dark` from `mockup.js`.

## Screens and what they cover

| # | Screen | Covers | States shown |
|---|---|---|---|
| 1 | `splash.html` launch screen | Brand | Light (blue) and dark (night) |
| 2 | `onboarding.html` follow athletes and clubs, then notification priming | US-03, US-15; no accounts | Step 1 (selection, long name), step 2 (before the system permission dialog) |
| 3 | `home.html` | US-03, US-07, US-09, US-11, US-13 | Live card with followed athletes, upcoming, leaders (men/women), news |
| 4 | `live.html` live standings | US-03, REQ-012 AC-1/AC-2 | Live, refreshing, offline/stale, men/women, playing game, final cut line, long names |
| 5 | `athlete.html` | US-15, US-11 | Following on, live tournament, season strip, history |
| 6 | `rating.html` | US-11, US-02 | Official with date, ± change, new entry, podium, category sheet |
| 7 | `calendar.html` | US-09, US-08 (registration opens the website form) | Live, registration open, planned, international with dates to be confirmed, completed |
| 8 | `notifications.html` | REQ-012 AC-1/AC-3/AC-4, US-05 | Unread vs read, correction, reminder, rating; settings with switches |
| 9 | `profile.html` app settings | Scope (athlete accounts later), CC BY 4.0 credit | Theme Авто/Світла/Темна, language, followed counts |

The «Обране» tab (list of followed athletes and clubs) isn't designed in this set. It reuses the onboarding rows and the live card rows.

## Navigation map

```
First launch:  Заставка → Знайомство (кого обрати) → Дозвіл на сповіщення → Головна
Later launches: Заставка → Головна (or the screen a notification deep-links to)

Tab bar ─┬─ Головна ── Сповіщення (bell) · Наживо → Спортсмен · Новина (web view)
         ├─ Турніри ── Календар → Етап наживо → Спортсмен
         │                      → Завершений етап → Протокол
         │                      → Заявка (opens the website form; no in-app registration yet)
         ├─ Рейтинг ── Рейтинг → Спортсмен · Категорія (bottom sheet) · Як рахується
         ├─ Обране ─── Мої спортсмени й клуби → Спортсмен · Додати (onboarding picker)
         └─ Профіль ── Налаштування → Сповіщення (settings) · Про ВФСБ · Положення · Про застосунок

Deep links from notifications:
  result / final / correction → live standings, scrolled to the athlete
  rating published            → rating, filtered to the athlete's category
  reminder                    → tournament in the calendar
```

Each tab keeps its own stack (React Navigation: a native stack per tab inside a bottom-tab navigator). Tapping the active tab pops to its root, tapping again scrolls to top.

## Tokens → React Native

`tokens.json` already holds px numbers (= dp/pt in RN). Build one theme object per scheme and pick it with `useColorScheme()` plus the manual override from Profile.

| tokens.json | React Native | Notes |
|---|---|---|
| `color.light.*`, `color.dark.*` | `theme.colors.*` | Same role names (`surfaceRaised`, `primaryText`, `onAccent`…). Never use `palette.*` in components, except fixed-dark parts (live card, toasts) |
| `font.nativeFamily.*` | `fontFamily` | One family per weight (`eUkraine-Bold`…). Android ignores `fontWeight` for custom fonts, so set the family, not the weight. Bundle TTF/OTF, not WOFF2 |
| `textStyle.*` (mobile values) | `Text` styles | `fontSize`, `lineHeight`; `letterSpacing` in RN is in points: `em × fontSize` (overline: 0.08 × 12 = 0.96). `uppercase` → `textTransform: 'uppercase'` |
| `fontVariantNumeric` | `fontVariant: ['tabular-nums']` | On every score, total, average, place, time and date |
| `space.*` | `padding`, `margin`, `gap` | Screen gutter `layout.gutter.mobile` = 16 |
| `radius.*` | `borderRadius` | Cards `lg` 12, controls `md` 8, pills `full` |
| `shadow.light.N`, `shadow.dark.N` | iOS `shadowColor/Offset/Opacity/Radius`, Android `elevation` | Dark theme relies on lighter surfaces more than shadows |
| `size.touchMin` 44, `size.controlXl` 56 | `minHeight`, `minWidth`, `hitSlop` | 36 px chips and pills get `hitSlop` to 44/48 |
| `size.bottomNav` 64 | `tabBarStyle.height = 64 + insets.bottom` | Insets from `react-native-safe-area-context` |
| `size.avatar.*`, `size.medal` | Avatar and medal components | Initials only; no athlete photos |
| `motion.duration.*`, `motion.easing.*` | Reanimated `withTiming(…, { duration, easing: Easing.bezier(...) })` | `reducedMotion` rule: durations 0 and no looping pulse when `AccessibilityInfo.isReduceMotionEnabled()` |
| `slant.ratio` 0.375 | `react-native-svg` `Polygon` | Badges, tab indicator, speed bars, progress segments. Don't use `skewX` on text |
| `zIndex.*` | `zIndex` | Sticky header 100, tab bar 200, sheet 500, toast 600 |
| `palette.medal.*` | Medal disc fills | Always with the place number and a spoken metal name |

CSS-only details that change in RN: icons are `react-native-svg` components with the same names (`star`, `bell`, `podium`…; `app.css` section 05 has the paths); `backdrop-filter` becomes `@react-native-community/blur` on iOS and a solid surface on Android; `color-mix()` values become precomputed rgba; sticky rows use `FlatList stickyHeaderIndices` or `SectionList` section headers.

## Component mapping

| Mockup | RN building block |
|---|---|
| `.m-statusbar` | Not drawn: `StatusBar barStyle` per screen (`dark-content` on light screens, `light-content` on splash, athlete header and every dark-theme screen) |
| `.m-nav`, `.m-largetitle` | Native stack header. iOS `headerLargeTitle: true` (collapses on scroll); Android top app bar |
| `.m-tabbar` | Bottom tabs with a custom `tabBar` for the slanted indicator and the live dot |
| `.m-row` live standings | `FlatList` rows, `getItemLayout` with a fixed 60 dp minimum, `stickyHeaderIndices` for the group switch and the column header |
| `.m-month` calendar | `SectionList` with sticky section headers |
| `.m-ptr` | `RefreshControl` (iOS spinner above content, Android circular indicator) |
| `.m-switch` | `Switch` (iOS: enable the system "On/Off labels"; Android: Material 3 switch with a check icon in the thumb) |
| `.v-segmented` | iOS `@react-native-segmented-control/segmented-control` styled with tokens, Android Material segmented buttons |
| `.m-sheet` | Bottom sheet (`@gorhom/bottom-sheet`); Android may use a modal bottom sheet with the same content |
| `.m-follow`, `.m-star`, `.m-remind` | `Pressable` with `accessibilityState={{ selected }}` and the word changing with the state |

## Platform notes

| Topic | iOS | Android |
|---|---|---|
| Titles | Large title 31 (Head Bold) collapsing to a 16 bold centred title; back is chevron + previous title | Top app bar, title left-aligned, 25 Head Bold collapsing to 20; back arrow; system back gesture/button always works |
| Tab bar | Translucent material over content, 64 + home-indicator inset | Opaque `surface`, 64 dp + gesture inset. Keep our slanted indicator instead of the Material pill so both platforms read as VFSB |
| Lists | Inset grouped (Profile, settings) | Full-bleed lists with 16 dp insets; same row heights |
| Sheets | Detents (medium) with grabber | Modal bottom sheet, scrim, drag handle |
| Pull to refresh | Spinner revealed above content | Circular indicator over content |
| Switch | UISwitch look, primary fill | Material 3 switch, primary track |
| Swipe actions (notifications) | Swipe left: «Видалити», swipe right: «Прочитано» | Long press → menu; no swipe-to-delete without undo |
| Launch | `LaunchScreen.storyboard`: blue (or night) background, centred inverse badge, speed bars | Android 12+ SplashScreen API shows the icon on a colour: `#0B3D91` background with the adaptive icon foreground. Our full splash design applies to iOS and pre-12 Android |
| App icon | 1024 master, no alpha; system applies the mask | Adaptive icon: `#background` layer + foreground (ring, field, emblem) inside the 66 dp safe zone; add a `monochrome` layer for Android 13 themed icons |
| Notification permission | Ask after the priming screen (onboarding step 2), never on first launch | Android 13+ `POST_NOTIFICATIONS` after the same priming. Notification channels match the settings toggles: «Результати», «Фінали», «Виправлення», «Рейтинг», «Нагадування», «Новини» |
| Haptics | `UIImpactFeedbackGenerator` / `UISelectionFeedbackGenerator` | `HapticFeedbackConstants` (`CLOCK_TICK`, `CONFIRM`) |

Haptics (always optional, respect system settings):

| Event | Feedback |
|---|---|
| Segmented change, star in a list, tab change | Selection |
| «Стежити» on, «Нагадати» on | Success / confirm |
| Pull-to-refresh threshold reached | Light impact |
| Refresh failed (offline) | Warning, plus the visible banner |

## Accessibility

- **Text size.** Every `Text` scales with Dynamic Type (iOS) and font scale (Android): `allowFontScaling` stays on. Cap at `maxFontSizeMultiplier` 2.0 for body and 1.6 for big display numbers. At 1.3× and above the standings row stacks: name and club on the first line, «Гра 4» and total on the second, so nothing is truncated. Never truncate names or club names; rows grow.
- **Targets.** At least 44 × 44 pt on iOS and 48 × 48 dp on Android. Visual 36 px chips and pills get `hitSlop` to reach that. Tab items are 64 high.
- **Tables for VoiceOver and TalkBack.** A standings or rating row is one accessible element (`accessible`, `accessibilityRole="button"`) with a full label, for example: «2 місце. Олександр Коваленко, «Страйк». Ви стежите. Сума 912, середній 228,00. Гра 4: 244. Зіграно 4 з 6.» Medals add «срібло». The visual column header is hidden from assistive tech (`importantForAccessibility="no-hide-descendants"`, `accessibilityElementsHidden`). The final cut line reads «Межа виходу у фінал: топ-8». Add a custom action «Стежити» / «Не стежити» on each row (`accessibilityActions`) so screen-reader users don't need a long press.
- **Live updates.** Don't announce every 60-second refresh. Announce only changes for followed athletes, politely (`AccessibilityInfo.announceForAccessibility`), at most once per refresh: «Олександр Коваленко: гра 4 — 244, 2 місце».
- **Not by colour alone.** Followed = yellow bar + star + «Ви стежите» in the label. Live = dot + word «Наживо». Unread = dot + «Нове» + bold title. Switches show I/O marks. Rating change = arrow shape + number. Medals carry the number.
- **Contrast.** Only token pairs from [colour.md](../tokens/colour.md). Text over the live card photo sits on a scrim of at least 60 %.
- **Motion and transparency.** With Reduce Motion: no pulsing live dot, no row flash, no shimmer, cross-fades instead of slides. With Reduce Transparency: solid tab bar and sheets.
- **Semantics.** Large titles and section titles get `accessibilityRole="header"`. Segmented controls are `tablist`/`tab` (or `radiogroup`/`radio`) with `selected` state. Set `accessibilityLanguage="uk-UA"` (iOS) on Ukrainian text so VoiceOver uses the Ukrainian voice; the English version switches it.

## Offline behaviour

The public app is read-only, so offline means "show the last data honestly", not "queue writes" (lane-side entry is the admin web app's job, see [quality.md](../../docs/quality.md)).

- **Cache.** Keep the last response for each screen (tournament standings, rating, athlete pages of followed athletes, calendar) on the device with its server timestamp. Open screens from cache first, then refresh.
- **Freshness.** While a live screen is focused and the app is in the foreground, refresh every 60 s (the same 60 s as the website, US-03) and on pull-to-refresh. Use `ETag`/`If-None-Match` so unchanged data costs almost nothing on weak venue Wi-Fi. Stop polling in the background; push notifications carry results instead.
- **Stale and offline.** When a refresh fails or `NetInfo` reports no connection: keep the table visible, show the banner «Немає звʼязку. Показано результати станом на 14:18…», add the «Офлайн» badge, and change «Оновлено о» to «Станом на 14:18:40 · 12 хв тому». Never show cached data as live without that time. Retry with backoff when the connection returns, then remove the banner.
- **Local actions.** Following, reminders and notification settings work offline: they are stored on the device and synced to the server (device token + follow list) with an idempotent `PUT`, retried until it succeeds. Reminders are local notifications, so they fire without a connection.
- **Blackouts and alerts.** Small payloads, no autoplaying media, images lazy-loaded and cached; the app opens to cached content when the network is down.

## Privacy

No login in this phase. The server stores only an anonymous device token, the follow list and notification preferences. Athlete data in the app is the same public set as the website: full name, club, results. No photos tied to names, no birth dates, no contacts; juniors get the same treatment with extra care in notifications (no push about juniors unless the user follows them explicitly).

## Open questions this design touches

- **Final format and number of finalists** ([open questions](../../docs/open-questions.md) 4a, 11): the «Фінал · топ-8» cut line takes the number from the tournament's format, not from the app.
- **Rating ties** (open question 1): the data shown has no ties; the shared-place display waits for the rule.
- **Categories** (open question 5): the picker lists men, women and juniors as data, so groups can be added.
- **Live ranking during a game**: places are ordered by the sum of games entered so far, so athletes whose current game isn't entered yet drop temporarily (marked «грає», «зіграно 3 з 6»). Confirm with the chief secretary that this is how the site's live table ranks too.
- **Push infrastructure**: the backend must emit events (game saved, final reached, correction logged, rating published) for the notifications in this design.
- **English UI**: the app follows the site (Ukrainian first, English second); English strings aren't drafted here.
