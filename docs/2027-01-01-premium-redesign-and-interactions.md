# 2027-01-01 — Premium redesign & interaction upgrade

**Scope:** upgrade the existing Orivon portfolio into a premium editorial experience **without**
replacing its identity, content, assets or functionality. Single-page static site, zero runtime
dependencies (unchanged), GitHub Pages deploy (unchanged).

## What was rebuilt

| File | Before | After | Notes |
|---|---|---|---|
| `index.html` | 632 lines | ~810 lines | new sections + hooks; all original copy, links and downloads preserved |
| `css/style.css` | 1861 lines | ~2680 lines | rebuilt as a token-driven design system |
| `js/app.js` | 479 lines | ~1470 lines | rewritten as guarded, self-contained modules |
| `js/data.js` | 771 lines | ~1000 lines | **existing data untouched**; 4 new consts appended |

Appended data (never a replacement): `FEATURED_WORK_IDS`, `SERVICES`, `PROCESS_STEPS`, `TOOL_GROUPS`.
`DESIGN_WORK`, `GALLERY_DETAILS`, `WORD_PROJECTS`, `EXCEL_PROJECTS`, `PPT_PROJECTS`, `TESTIMONIALS`
are byte-identical to the previous commit.

## Page order

Hero → Marquee → **01 Selected Work** → **02 The Office Studio** → **03 My Process** →
**04 Services** → **05 Software & Skills** → **06 About** → **07 Testimonials** → **08 Contact** → Footer.

Nav: Home · Work · Documents · Services · Tools · About · Contact + “Let’s Talk” (scrollspy + sliding pill).

## Design system

- **Spacing:** 8-point scale `--sp-1…--sp-16` (0.5rem → 8rem). Section rhythm `--section-pad: clamp(4rem, 9vw, 8rem)`.
- **Type scale:** `--fs-2xs … --fs-4xl` with three line heights (`--lh-tight/snug/body`).
  Archivo (display) · Instrument Serif (editorial) · Inter (body) · IBM Plex Mono (labels).
- **Colour:** brand palette unchanged — Champagne Gold `#D6B36A` is the single accent in
  Midnight, Gold Shadow `#A98545` in Ivory; new helper tokens only (`--band`, `--grid-line`,
  `--glass-bg/border`, `--sk-base/shine`, `--wa-*`, `--danger`).
- **Radii:** `--r-xs/sm/md/lg/xl/pill`. **Elevation:** `--sh-1/2/3` + `--glow`.
- **Motion:** `--ease`, `--ease-out`, `--t-fast/med/slow`.
- **Glass** is used in exactly three places where it does a job: sticky header, search panel, contact form.
- **Canvas grid:** Figma-style 64px grid baked into the `body` background (viewport-fixed, no extra DOM).

## Signature elements

1. **Continuous SVG accent line** — one `<path pathLength="1">` spanning the whole document
   (`position:absolute; inset:0` on `body`), drawn with `stroke-dasharray/offset` from scroll
   progress, plus a “pen tip” node located with `getPointAtLength()`. Connects Hero → Work →
   Process → About → Tools → Contact → Footer. Sits at z-index 2, under `.wrap` content (z-index 3).
2. **Full-bleed hero** — welcome kicker → per-character name reveal → role → description → CTAs →
   socials, with a cinematic portrait (glow, light sweep, offset accent frame, glass availability badge).
3. **Interactive project showcase** — left list (hover/click/keyboard) + right preview that swaps
   with a clip-path reveal, skeleton handoff and pointer-driven CSS 3D tilt. All 16 projects remain
   in the filtered masonry grid, and all 16 also appear in the horizontal photo row
   (scroll-snap + drag + arrows + keyboard + swipe).
4. **Scroll-driven process** — 5 steps; left rail `position: sticky` on ≥901px with a scroll-derived
   progress meter, index counter and dimmed/inactive panels; below 900px it collapses to natural
   vertical scrolling.

## Interactions implemented

| Requirement | Where |
|---|---|
| Toggle squash | theme toggle, nav toggle, filters, doc tabs, tool buttons, process buttons, dots, arrows, FAB, magnetic buttons |
| Magnetic buttons | every `.btn-magnetic` (hero, header CTA, about, stage, doc stage) — button translates/tilts, inner label travels further; auto-disabled on touch and reduced-motion |
| Tap pill glide | nav, filter bar, doc tab bar — front pill 320ms, blurred back pill 620ms + 70ms delay |
| Skeleton handoff | work grid, gallery row, showcase stage (shimmer → image fade, no layout shift; intrinsic `width`/`height` kept) |
| Origin-aware menus | search panel (origin from the trigger’s centre, measured against the header so scaling cannot skew it) and the mobile nav sheet (origin from the toggle) |
| Expandable search | unfolds from the icon; indexes 16 projects, 30 documents, 6 services, 8 tools, 9 sections; Enter opens the top hit; Esc / outside-click closes |
| Ambient + cinematic lighting | hero/contact radial washes, portrait glow + light sweep, stage vignette, `.grid-canvas` wash |
| 3D | CSS `perspective` + `rotateX/Y` tilt on the project preview only (no WebGL, no dependency) |
| Button-to-progress | contact submit → validation → spinner + meter → mailto hand-off → success/error status → button restored; duplicate submits blocked |
| Light/dark | Midnight/Ivory, persisted in `localStorage`, system preference on first visit, cross-fade, brand marks swap |

## Accessibility & performance

- Semantic landmarks, skip link, visible `:focus-visible`, `aria-selected / expanded / pressed / live / label`
  on every dynamic control, roving arrow keys on the showcase list, doc tabs and process rail.
- `prefers-reduced-motion` kills animation, reveals content immediately and freezes the marquee/strip.
- `<noscript>` style block guarantees nothing stays hidden if JavaScript never runs.
- Touch: `@media (hover: none)` neutralises hover transforms; inline links get 40px hit areas;
  no control under 32px; no hover-only feature.
- Zero new runtime dependencies; images stay WebP with intrinsic dimensions and `loading="lazy"`
  below the fold; scroll work is `requestAnimationFrame`-throttled and passive.

## Deliberate deviations

- **GSAP ScrollTrigger / Framer Motion were not added.** The repo is a zero-dependency static site
  with no build step; shipping a CDN or bundling an animation library would have added weight and a
  failure mode for one pinned section. The pinned process section, scroll progress and staggered
  reveals are implemented with CSS `position: sticky`, `IntersectionObserver` and `rAF`.
- **Software logos are inline SVG brand tiles** (Photoshop / Lightroom / Word / Excel / PowerPoint /
  CorelDRAW / HTML / CSS) rather than binary logo files — no new assets, no licence exposure, theme-safe.
- **Web Development lists HTML + CSS only.** No backend technology is claimed anywhere; the category
  note says so explicitly.
- **Process visuals** reuse the CSS document mockups rather than inventing new imagery.

## Verification (run at build time)

- `python tools/check-asset-refs.py` → 74 references across 4 files, every asset resolves.
- jsdom smoke test (49 checks) → render, filters, tabs, modal, search, theme, form progress, a11y basics. **49/49**.
- Headless Chrome audit at 1440 / 1180 / 820 / 390 / 360 px → no horizontal scroll, no unclipped
  overflow, no text overflow, all sections rendered, no console errors. **5/5 clean**.
- Headless Chrome interaction audit (32 checks) → mobile menu, tap targets, theme + contrast
  (both themes ≥ 4.5:1), accent-line draw, process pinning + meter, showcase swap, modal open/close,
  document tabs + real file links, magnetic buttons, search origin + results, reduced-motion. **32/32**.

---

## Follow-up — logos, backdrop, two fonts, extra interaction wiring

Scope was limited to what was asked; no section was redesigned or removed.

### Software marks (Software & Skills)
`LOGOS` in `js/app.js` is now asset-driven: `src` → the real logo file from `logos/`, `svg` → a vector
mark only where no file exists. Rendered through one helper, `logoMark(key, kind)`.

| Entry | Mark |
|---|---|
| CorelDRAW | `logos/Corel Draw Logo.png` |
| Microsoft Word | `logos/Microsoft Logo.png` |
| Microsoft PowerPoint | `logos/Power Point Logo.png` |
| Microsoft Excel | `logos/Excel Logo.png` |
| Adobe Photoshop, Adobe Lightroom | vector Adobe-style app tile — **no file supplied yet** |
| Frontend / Backend / HTML / CSS | vector glyph |

`logos/` contained four files at the time of writing. Dropping `Photoshop` and `Lightroom` images into
that folder and adding one `src` line each in `LOGOS` completes the set — nothing else changes.

Tiles became neutral (theme canvas + hairline border) so the artwork reads on both themes, and every
logo fades in through the existing skeleton-handoff helper (`.logo-fade` / `is-ready`) — no hard swap.

### Web Development group
Now lists **Frontend Development** and **Backend Development** (as requested) with the existing
**HTML** and **CSS** entries kept. Copy is deliberately generic — no specific backend language or
framework is claimed.

### Canvas backdrop
`body` layers `background/download (73).jpg` under the Figma grid and a theme veil
(`--bg-veil`: 0.80 Midnight / 0.93 Ivory), `cover`, `fixed`, so the photo blends into `--bg`
instead of replacing it. Text contrast is unchanged because the veil sits on top.

### Typography
Only two families now: **Clash Display** (display) and **Montserrat** (body, accents, labels), both
self-hosted from `fonts/` via `@font-face`. The Google Fonts request was removed and the two
heaviest faces are preloaded. `font-weight: 800` was normalised to `700` because Clash Display has
no 800 cut. Self-hosted fonts need an `http(s)` origin — `python -m http.server` locally, or the
deployed site.

### Interaction wiring
- **Send message** button is now magnetic (`.btn-magnetic`); the label travels further than the
  button while the progress meter stays put (`> span:first-child` selector).
- **Tap pill glide** extended to the two sub-section selectors that had no pill: the process step
  rail and the software list (new vertical `.glide-v`). The pill carries the active highlight on
  desktop; the old tint background returns under 900px where the process rail scrolls horizontally.
- Theme toggle squash, origin-aware search/menu, expandable search, skeleton handoff and the
  button-to-progress flow were already in place and re-verified.

### Verification
- Viewport audit 1440/1180/820/390/360 px → clean (a 360px grid blow-out introduced by the new
  process wrapper was found and fixed with `minmax(0, 1fr)` + `min-width: 0`).
- Upgrade audit (28 checks) → fonts loaded and limited to two families, backdrop applied, four logo
  files wired + loaded + faded in, selection/description/capabilities preserved, both pills aligned,
  magnetic send button, toggle squash, search origin, no console errors. **28/28**.
- Regression suites re-run → interaction **32/32**, jsdom smoke **50/50**, viewport audit clean.

---

## Follow-up — ten more projects added

Ten PNG exports were sitting in `assets/images/` but were never wired into the portfolio. They were
converted with the existing pipeline (`python tools/optimize-assets.py --clean`) and added to both
`DESIGN_WORK` and `GALLERY_DETAILS`.

| Project | Category | Year | WebP | Before → after |
|---|---|---|---|---|
| Big John — November Flyer | Food & Hospitality | 2026 | 900×900 | 2.21 MB → 167 KB |
| Scent Design | Beauty & Fashion | 2026 | 900×1125 | 776 KB → 36 KB |
| Praise in Zion | Faith & Church | 2026 | 900×1125 | 2.15 MB → 133 KB |
| TTLCM — 40 Days | Faith & Church | 2026 | 900×1125 | 2.55 MB → 150 KB |
| Mama's Birthday (Church) | Faith & Church | 2026 | 900×1125 | 1.70 MB → 110 KB |
| Mama's Birthday II | Faith & Church | 2026 | 900×1125 | 1.90 MB → 120 KB |
| Prince Ub — Art Piece | Social Media | 2026 | 900×1125 | 1.72 MB → 139 KB |
| Happy Independence | Social Media | 2026 | 900×867 | 1.18 MB → 63 KB |
| Seasons Greetings 2026 | Social Media | 2026 | 900×1125 | 1.12 MB → 54 KB |
| Welcome to 2027 | Social Media | 2027 | 900×1125 | 2.04 MB → 83 KB |

**18.9 MB of PNG → 1.06 MB of WebP (−94%).** The PNG sources were parked in `_originals/`
(git-ignored) so the repo only carries the WebP files, matching every other image on the site.

Counts and copy updated to match: filter bar (`All 26`, Beauty 3, Church 6, Food 3, Events 2,
Entertainment 1, Social 11), the Work section description (“Twenty-six commissioned pieces”), the
About stat (Design projects → 26) and the README.

New case studies carry **name, category, year, software, a palette sampled from the actual pixels**
and a description/objective. `typography`, `challenges` and `solution` were deliberately left out for
these ten — they can't be read off the artwork, and the modal skips empty fields, so nothing renders
blank.

Note: `tools/check-asset-refs.py` has a character class that excludes parentheses, so
`assets/images/MAMA'S BIRTHDAY (CHURCH).webp` is the one reference it does not scan (83 refs checked
instead of 84). Verified separately: all 26 grid images decode in Chrome.

### Verification
- New-work audit (22 checks) → 26 cards in the grid and the photo row, all 10 new titles present,
  every image `.webp`, filter counts match the label text and the click result, all 26 images decode,
  skeleton handoff completes on all 26, case study opens with palette + description, the new work is
  searchable. **22/22**.
- Regression suites → jsdom smoke **50/50**, interaction **32/32**, upgrade **28/28**, viewport audit
  clean at 1440/1180/820/390/360.

---

## Follow-up — real flyer details + sharper, liquid backdrop

### The ten flyers now carry their real details
The brief for each piece replaced the placeholder copy written from file names. Titles, client,
type, palette and description come straight from the supplied notes; nine of the ten were covered
(`Welcome to 2027` was not in the list and still carries the earlier draft copy).

| Id | Title | Type |
|---|---|---|
| big-john-november | Big John — Welcome to November | Hotel Promotion · November |
| happy-independence | Happy Independence Day, Nigeria | National Holiday Greeting · Independence Day |
| mamas-birthday-church | Happy Birthday, Pastor — Church Family Tribute | Birthday Tribute · Church Family |
| mamas-birthday-2 | Happy Birthday, Pst. Rose Lawrence — Media Unit | Birthday Tribute · Media Unit |
| praise-in-zion | Praise in Zion — Unforgettable 8 | Gospel Concert · December 2026 |
| prince-ub-art | Prince UB Artograph | Brand & Service Promotion |
| scent-design | Millicent Fresh — Aloe Vera | Product Advertising · Personal Care |
| seasons-greetings-2026 | Season's Greetings 2026 — Lifegate Power Ministries | Seasonal Greeting · Christmas & New Year 2026 |
| ttlcm-40-days | 40 Days of Fasting and Prayer — The Throne of Light | Fasting & Prayer Program · February 2027 |

`GALLERY_DETAILS` gained a `type` field, rendered as **Type** in the case-study meta grid.
`Season's Greetings 2026` moved to the church bucket, so the filter bar now reads
All 26 · Beauty 3 · Church 7 · Food 3 · Events 2 · Entertainment 1 · Social 10.

### Backdrop — sharper, immersive, liquid
- **Sharper:** the supplied 736×513 JPG was upscaled 2× with Lanczos + unsharp and saved as
  `background/orivon-backdrop.webp` (1472×1026, 92 KB). Measured with a Laplacian variance at the
  size the browser paints (1440×1004 cover crop): **77.9 → 183.0, +135%**.
- **Immersive:** the photo moved out of the `body` background into a fixed `.bg-stage` layer with
  four stacked layers — photo → veil + vignette → liquid light → canvas grid. The veil dropped from
  0.80 to 0.74 and the plate is inset 8% so it can drift and parallax without exposing an edge.
- **Liquid:** the photo carries an SVG `feTurbulence` + `feDisplacementMap` filter (`#bgLiquid`,
  scale 24) for an organic warp, plus three slow-drifting gradient light blobs and a 46 s drift on
  the plate. Scroll adds a ±2vh parallax (`initBackdrop`, rAF-throttled).
- **Cost:** the first recipe used `filter: blur(64px)` + `mix-blend-mode: screen` on the blobs and
  cost ~48 fps while scrolling (software rendering). The radial gradient is now the soft edge and
  the blend mode is gone; the drift animates translate only (scale would re-rasterise the warped
  photo each frame). Measured after the fix: **47 fps vs a 53 fps ceiling with the whole backdrop
  hidden** — the liquid filter itself accounts for ~1 fps.
- Disabled ≤900px and under `prefers-reduced-motion` (photo stays, warp and motion drop).

### Verification
- Contrast sampled from real rendered pixels (7 text blocks × 2 themes, content hidden):
  worst **5.16** Midnight, **4.96** Ivory — both above 4.5:1.
- Suites: smoke **50/50**, interaction **32/32**, upgrade **34/34** (6 new backdrop checks),
  new-work **24/24** (type/description now asserted), viewport audit clean.

