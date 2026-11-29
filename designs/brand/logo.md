# Logo

> **Status: temporary theme, pending approval by the federation's leadership.** The modernised badge is a proposal. The bowler is a silhouette traced from a federation photo (see [The bowler](#the-bowler)), and all text in the delivered files is converted to outlines, so they render the same everywhere.

## Concept

The federation's badge since 2005 is a white disc with a blue outer ring, the federation's name running around the ring, and a yellow parallelogram slanted to the right with a dark blue bowler in the delivery pose and a small ball. The modernised version keeps every one of those ideas, because recognition is worth more than novelty for a national body, and redraws them as a flat, geometric sports mark:

| Kept from 2005 | Changed |
|---|---|
| Round badge, blue ring, white field | One clean blue (#0B3D91), no gradients or outlines; a yellow keyline between ring and field makes the national pair explicit |
| Name around the ring, uppercase | Set in e-Ukraine Head Bold, the state display typeface, with even tracking |
| Yellow parallelogram slanted right | Exact slant of 0.375 horizontal per vertical (20.6°). The same slant drives the UI: badges, tab indicators, speed bars |
| Bowler in the delivery pose, ball near the floor | Bold flat silhouette that breaks out of the parallelogram: torso inside the yellow shape, limbs and ball outside it, so the motion "doesn't fit in the frame" |

Two separators on the ring, at 9 and 3 o'clock, are small parallelograms with the emblem's slant instead of dots.

## Files

All files are SVG in `designs/brand/`, no raster content. They are **build outputs**: edit the masters in `source/masters/` (live text) and run `source/build_logo.py` (see [Building the files](#building-the-files)).

| File | Use | viewBox | Notes |
|---|---|---|---|
| `vfsb-badge.svg` | Primary full-colour emblem, from 96 px | 0 0 512 512 | Ring text outlined from e-Ukraine Head Bold |
| `vfsb-badge-inverse.svg` | Dark and brand-blue backgrounds | 0 0 512 512 | Transparent ring band, white rule and white text |
| `vfsb-badge-mono.svg` | Stamps, protocols, embossing, engraving | 0 0 512 512 | All `currentColor`; figure knocked out of the yellow shape by a 12-unit halo mask |
| `vfsb-mark.svg` | Emblem without ring text, 16–48 px: header, avatars, social profile, map pins | 0 0 512 512 | Thicker ring band (34 units) for small sizes |
| `vfsb-lockup-horizontal.svg` | Mark + «ВФСБ» + full name on two lines, light backgrounds | 0 0 702 120 | viewBox trimmed to the ink of the name |
| `vfsb-lockup-horizontal-inverse.svg` | Same, on blue or night backgrounds | 0 0 702 120 | White wordmark and name |
| `app-icon.svg` | iOS and Android master | 0 0 1024 1024 | Opaque, square corners, content inside the adaptive safe zone |
| `favicon.svg` | Browser tab | 0 0 512 512 | Mark tuned for 16–32 px |

On the website header the lockup is built in HTML (`.v-brand`: `vfsb-mark.svg` + text), so it can drop the full name below 768 px. See [components.md](../components.md#header-and-navigation).

## Structure and ids

Every logo file uses the same element ids, so parts can be edited or swapped by id:

| id | What it is |
|---|---|
| `ring` | Blue outer band (badge, mark); white outer rule (inverse); ink rule (mono) |
| `keyline` | Yellow ring between band and field; ink rule in mono; yellow ring in the app icon |
| `field` | White disc behind the emblem |
| `ring-text-top`, `ring-text-bottom` | One `<text>` per arc, for outlining |
| `separators` | Two slanted bars on the ring |
| `emblem` | Group in local coordinates (centre 0,0), positioned by one `transform` |
| `speed-shape` | Yellow parallelogram |
| `bowler` | The figure. The group sets `fill`, so a pasted path without its own fill inherits the right colour |
| `ball` | Separate circle |
| `bowler-halo`, `ball-halo` | Mono only, inside the mask that knocks the figure out of the parallelogram |
| `mark`, `wordmark`, `divider`, `name` | Lockups only |
| `background` | App icon only |

Referenced definitions (text arcs, the mono mask) carry a file prefix (`vfsb-badge-arc-top`, `vfsb-mono-halo`) so several SVGs inlined in one HTML page don't collide.

## Construction

### Badge (512 grid, centre 256,256)

| Part | Geometry |
|---|---|
| Ring | r 182–250, #0B3D91. 6 units of margin to the viewBox edge |
| Keyline | r 174–182, #FFD500 |
| Field | r 174, #FFFFFF |
| Ring band centre line | r 216 |
| Top text | Baseline arc r 206, `M50 256 A206 206 0 0 1 462 256` (clockwise over the top). Glyphs grow outward to about r 226 |
| Bottom text | Baseline arc r 226, `M30 256 A226 226 0 0 0 482 256` (counter-clockwise under the bottom, so the text reads upright). Glyphs grow inward to about r 206 |
| Text style | e-Ukraine Head Bold, 28 units, uppercase content, `text-anchor="middle"` with `startOffset="50%"` so each line centres on 12 and 6 o'clock whatever its exact width |
| Tracking | Top 2 units, bottom 5 units. The bottom line is shorter (20 characters against 23) and its glyph tops converge towards the centre, so it gets more space to balance the two arcs |
| Separators | Parallelograms 12 × 24 with slant 0.375, centred on r 216 at 9 and 3 o'clock |
| Emblem | `translate(256 256) scale(0.96)` |

Cap height of e-Ukraine Head is assumed at about 0.72 em (20 units at 28). The 24-unit margins inside the band on each side of the text absorb some error; check after outlining.

### Emblem (local coordinates)

| Part | Local geometry |
|---|---|
| Speed shape | `M-72 98 H40 L113.5 -98 H1.5 Z`: 112 wide, 196 tall, top shifted 73.5 right (slant 0.375). Bottom edge y 98 is the floor line |
| Bowler | Traced silhouette, height 189, top-left at (−122, −91), feet on the floor line y 98, facing right. Has its own head and ball |
| Ball | Part of the silhouette (`#bowler-ball`), cradled at the athlete's knee, separated from the arm by a gap |
| Overall extent | About 157 units from the centre (trailing toe and ball) |

## The bowler

The figure is traced from the federation photo `DSC00898` (an athlete in the classic finish position: sliding on the right leg, trailing leg extended back, ball cradled at knee height, facing down the lane). It was chosen over a front-on pose (`DSC00970`, kept in `source/bowler-silhouette-front.svg`) because the side view keeps the head, ball, slide leg and trailing leg apart, so the figure still reads at 32 px. See `source/badge-comparison.png`.

How it was made:

1. Background removal with the `u2net_human_seg` model, then a Gaussian smoothing pass and Potrace vectorisation (smooth curves, small specks dropped).
2. The ball is redrawn as a perfect circle and separated from the arm by a gap.
3. The athlete's face is turned three-quarters to the camera, so the traced head had no profile. It is replaced by a round head with a gap at the neck, so head and ball form a pair of circles. This also makes the figure a pictogram rather than a portrait.

The result is `source/bowler-silhouette-side.svg`: `#bowler-body`, `#bowler-head` and `#bowler-ball`, height normalised to 1000 units. Gaps are 24 source px (about 4.5 local units), so at 32 px head and ball merge into the mass, which is intended.

### Bowler box per file

The traced figure sits in `#bowler` in **local coordinates** and is identical in every file, because each file positions `#emblem` with its own transform. For reference, the same box in each file's own viewBox:

| File | `#emblem` transform | Bowler box in viewBox (x, y, w, h) | Floor line y |
|---|---|---|---|
| `vfsb-badge.svg`, `-inverse`, `-mono` | translate(256 256) scale(0.96) | 132.16, 168.64, 216, 181.44 | 350.08 |
| `vfsb-mark.svg` | translate(256 256) scale(1.25) | 94.75, 142.25, 281.25, 236.25 | 378.5 |
| `favicon.svg` | translate(256 256) scale(1.3) | 88.3, 137.7, 292.5, 245.7 | 383.4 |
| `app-icon.svg` | translate(512 512) scale(1.7) | 292.7, 357.3, 382.5, 321.3 | 678.6 |
| `vfsb-lockup-horizontal.svg`, `-inverse` | translate(60 60) scale(0.293) | 22.2, 33.34, 65.93, 55.38 | 88.71 |

All corners of the box stay inside the white field: the far corner (−129, 98) is 162 local units from the centre, which is 155.5 in the badge (field r 174), 202.5 in the mark (r 222), 210.6 in the favicon (r 228), 275.4 in the app icon (r 296) and 47.5 in the lockup (r 52).

### Mark, favicon, app icon

| File | Ring | Field | Emblem scale | Emblem extent | Clear of ring |
|---|---|---|---|---|---|
| Mark | r 222–256 | r 222 | 1.25 | 197 | 25 |
| Favicon | r 228–256 | r 228 | 1.3 | 204 | 24 |
| App icon | Blue square, yellow ring r 296–310 | r 296 | 1.7 | 267 | 29 |

App icon safe zone: Android adaptive icons guarantee a centred circle of 66/108 of the canvas, which is r 313 on 1024. The outer edge of the yellow ring is at r 310.

### Legibility at small sizes

At 32 px the mark renders 1 local unit as 0.078 px. Rules for the traced figure:

- every limb at least 13 local units wide (1 px at 32 px);
- every gap between parts (head and shoulders, arm and knee, hand and ball) at least 13 units;
- below 24 px only the blue disc, yellow slash and figure mass need to read. The 16 px favicon is a recognition shape, not a drawing.

## Colour versions

| Background | Use |
|---|---|
| White, #F5F7FA, light photos | `vfsb-badge.svg` |
| Brand yellow #FFD500 | `vfsb-badge.svg` (the blue ring holds the edge) |
| Brand blue #0B3D91, #0A2354, night #0A1428 | `vfsb-badge-inverse.svg` |
| Any photograph | `vfsb-badge.svg`: it's opaque, so it reads on any image. Don't use the inverse on photos |
| One ink only | `vfsb-badge-mono.svg` in black, navy #0A2354, white, gold foil or blind emboss |

## Clear space and minimum size

- **Clear space** around the badge and mark: x = ¼ of the diameter on every side. Around the lockup: x = ½ of the mark's height. Nothing else enters that zone: text, other marks, photo edges, the screen edge.
- **Minimum sizes**:

| Version | Screen | Print |
|---|---|---|
| Badge with ring text | 96 px | 25 mm |
| Mark | 24 px (16 px as favicon only) | 8 mm |
| Lockup height | 32 px | 10 mm |

## Don'ts

- Don't stretch, squash or rotate. The slant is already built in.
- Don't recolour, even for an event or a sponsor.
- Don't add shadows, outlines, gradients, bevels or 3D.
- Don't put the inverse badge on a light background; its white text disappears.
- Don't put the mark inside another frame or shape (square plates, shields, stars).
- Don't rearrange the lockup, change its typeface, or set the name on one line.
- Don't redraw the ring text in another typeface.

## Production checklist

1. ~~Traced silhouette in every file~~ done by `build_logo.py`, including the mono halo.
2. ~~Text to outlines, `@font-face` removed~~ done by `build_logo.py`.
3. ~~Lockup viewBox trimmed to the ink~~ done by `build_logo.py`.
4. Get the written OK of the athlete in photo `DSC00898` for the use of the traced pose (see below).
5. Export: `favicon.ico` (32 px), `apple-touch-icon.png` (180 px from `app-icon.svg`), Android adaptive layers (background = `#background`, foreground = everything else), Open Graph image 1200 × 630 with the badge on brand blue.
6. Run the SVGs through SVGO with `removeViewBox` and `cleanupIds` disabled, so ids survive.

## Rendering notes

- The delivered files contain no `<text>`, so `<img>`, CSS backgrounds, documents and design tools all render them identically, with no font loading. The masters in `source/masters/` keep live `<text>` and need the fonts to preview.
- Serve `designs/` over HTTP when screenshotting (for example `python3 -m http.server` from `designs/`). Some browsers refuse font loads between `file://` folders.

## Decisions for the federation

These need leadership approval and may depend on the missing brand book (see [open question 10](../../docs/open-questions.md)):

1. Approve the modernised badge as a successor to the 2005 badge, or keep the original for official documents during a transition.
2. Ring text: full name in uppercase as now, or add «ВФСБ» or «2005».
3. The traced bowler comes from photo `DSC00898`. The round pictogram head makes the athlete unrecognisable, but ask the athlete for a written OK before the logo is published.
4. An English lockup for the English version of the site («All-Ukrainian Sport Bowling Federation»), or the Ukrainian lockup on both.

## Building the files

```sh
cd designs/brand/source
uv run --with "fonttools[woff]" --with uharfbuzz python build_logo.py
```

For each master in `masters/`, the script puts the silhouette into `#bowler` (and the mono halo), removes the old separate ball, converts every `<text>` to glyph outlines shaped with HarfBuzz (kerning matches browsers), removes the `@font-face` rules, trims the lockup viewBox, strips editing comments and writes the result to `designs/brand/`. To change the wording, letter-spacing or colours, edit the master and rebuild. To change the figure, replace `bowler-silhouette-side.svg` (keep its three ids) and rebuild.
