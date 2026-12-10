# 2026-12-10 — Image performance pipeline (62 MB → 6 MB)

**Goal:** make the ORIVON portfolio load fast on GitHub Pages. The page was
visually finished but shipped ~62 MB of imagery, so first paint stalled,
scrolling janked and mobile data users paid for pixels no screen could show.

---

## 1 · Diagnosis

| Symptom | Cause |
|---|---|
| ~45 MB of work imagery | 16 posters stored as **1.5–5.3 MB PNGs** at 1200 px+ |
| ~12 MB of portraits | 10 photos at **0.9–1.4 MB each**, all PNG |
| 1.3 MB hero | `profile.png`, 1200 px, displayed at 300 px max |
| 3.4 MB reference art | `Brand Identity Sheet.png` — never requested by the site |
| Grid re-flowed while scrolling | no intrinsic `width`/`height`, so the masonry had to re-measure every image after decode |
| Brand marks blurry-heavy | `mark.png` 32 KB rendered at 31–42 px tall; `wordmark.png` shipped at 2575 px wide, displayed at 19 px |

PNG is a lossless format: photographic and grainy poster artwork balloons in it.
None of this was a design problem — it was a delivery problem.

## 2 · The pipeline

`tools/optimize-assets.py` (Pillow, no other dependencies) owns every export:

| Job | Output | Cap | Quality |
|---|---|---|---|
| Work posters (`assets/images/*.png/*.jpg`) | `*.webp` | 900 px wide | q76 |
| Portraits (`assets/portraits/*.png`) | `*.webp` | 700 px wide | q76 |
| Hero `profile.png` | `profile.webp` | 700 px wide | q78 |
| Brand marks | `mark*.webp` / `wordmark*.webp` | 130 px / 480 px | q90, alpha kept |
| Favicons | same filenames, PNG | unchanged size | `optimize=True` |

Design rules baked in:

- **Display-sized, not original-sized.** 900 px covers a ~430 px masonry column
  on a 2× display with room to spare; 700 px covers the hero, the About portrait
  and the studio strip.
- **Originals are never overwritten.** `<name>.png` stays beside `<name>.webp`
  until `--clean` parks it in `_originals/` (git-ignored), so nothing is lost and
  no re-export needs a re-download.
- **`tools/asset-manifest.json`** records the final `w` / `h` / `bytes` of every
  output. That file, not guesswork, is where the `width`/`height` attributes in
  `js/data.js` and `index.html` come from.
- `logo.png` (unused legacy) and `Brand Identity Sheet.png` (reference art) are
  never referenced by the site, so they are parked, not converted.

## 3 · Result

```
TOTAL   60.32 MB  →  3.09 MB   (−95%)
```

| Asset | Before | After |
|---|---|---|
| 16 work posters | 47.0 MB | 2.8 MB |
| 10 portraits | 11.8 MB | 0.20 MB |
| Hero `profile` | 1287 KB → **21 KB** | |
| Wordmark (used at 19 px) | 56 KB → **11 KB** | |
| Mark (used at 31 px) | 32 KB → **3 KB** | |
| `Brand Identity Sheet.png` | 3.4 MB | parked off-tree |
| **`assets/` on disk** | ~62 MB | **5.9 MB** (incl. ~2 MB of downloadable Office files + CV) |

Heaviest surviving image is 377 KB (`Month of April.webp` — a dense grainy
poster); the median work image is ~150 KB. Quality was checked at 100 % on the
busiest poster (`Call fo Auditions`) — text, gradients and grain all hold.

## 4 · What changed in the code

- `js/data.js` — every `DESIGN_WORK` entry points at `.webp` and carries `w`/`h`.
- `js/app.js` — grid and modal images emit `width`/`height` + `decoding="async"`;
  grid stays `loading="lazy"` (below the fold), hero stays eager + `fetchpriority="high"`.
- `index.html` — hero, About portrait, studio strip (16 tags), header mark/wordmark,
  philosophy mark and footer brand all point at `.webp` and declare intrinsic size.
  Brand `<img>`s got `fetchpriority="low"` so they never compete with the hero.
  The About fallback now points at `profile.webp`.
- `.gitignore` — `_originals/` excluded from the deploy.
- `tools/check-asset-refs.py` — new. Scans `index.html`, `css/*.css`, `js/*.js`
  for `assets/...` paths and fails on any that don't exist. Run it after every
  asset change; it is what catches "converted to WebP but forgot a reference".

## 5 · Why this is safe

- WebP is supported by every browser shipped since 2020 (Chrome 32+, Firefox 65+,
  Safari 14+, Edge 18+) — no `<picture>` fallback needed for a 2026 portfolio.
- Favicons and the OG share image stay PNG, because social scrapers and some
  OS shells still expect it.
- Layout is unchanged: CSS sizes are untouched, and `width`/`height` only supply
  the aspect ratio the CSS already implied — so every box is reserved *before*
  the bytes arrive. Reduced-motion, theme swap and the studio-strip marquee are
  unaffected.

## 6 · Re-running

```bash
python tools/optimize-assets.py           # convert + report (idempotent — re-reads
                                          # parked sources from _originals/)
python tools/optimize-assets.py --clean   # + park sources in _originals/
python tools/check-asset-refs.py          # 0 = every reference resolves
python -m http.server 8000                # then check http://localhost:8000
```

## 7 · Follow-ups (not blockers)

1. Add `srcset` for the two heaviest posters if a 2× mobile audit asks for it.
2. Consider AVIF for work posters — roughly another −30 %, but encode time is
   noticeably longer; the manifest format already accommodates a second file.
3. `elijah-10.webp` (17 KB) is exported but unreferenced — kept as a spare hero
   candidate. `_originals/` holds the master of everything if a crop is wanted.
