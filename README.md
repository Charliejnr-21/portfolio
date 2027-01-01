# ORIVON — Portfolio

> **From vision.** — *Orí* (Yoruba): inner vision, destiny.

The studio portfolio of **Elijah Charles Sunday — Creative Lead at Orivon**. Brand identity · Art direction · Campaign design, plus business documents, dashboards and presentations. Based in Akwa Ibom, Nigeria — working worldwide.

### 🌐 Live site — [https://charliejnr-21.github.io/portfolio/](https://charliejnr-21.github.io/portfolio/)

---

## 🎨 Design

A clean, **editorial, Behance-inspired** portfolio in the official Orivon brand palette, with a premium dark mode and a warm light mode. The work leads — the interface stays out of the way.

**Themes:** **Orivon Midnight** (default — Deep Navy Black canvas, Warm Ivory type, Champagne Gold accents) and **Orivon Ivory** (Warm Ivory canvas, Deep Navy headings, Gold Shadow accents), toggled in the header and remembered per visitor.

| Token | Value |
|-------|-------|
| Canvas | Deep Navy Black `#071321` / Warm Ivory `#F7F2E8` |
| Surfaces | Deep Navy `#0B1F3A` / Pure White `#FFFFFF` |
| Ink | Warm Ivory `#F7F2E8` / Charcoal Black `#111315` |
| Accent | Champagne Gold `#D6B36A` / Gold Shadow `#A98545` |
| Secondary | Soft Gold `#E5C98A` · Slate Blue `#344B68` · Muted Ivory `#E9E1D2` |
| Display type | **Clash Display** — self-hosted from `fonts/clash-display-font/` |
| Editorial accents | **Montserrat** italic |
| Body | **Montserrat** — self-hosted from `fonts/montserrat/` |
| Labels & metadata | **Montserrat** (uppercase, tracked) |

Two typefaces only, both served from the repo (`fonts/`) — no Google Fonts request.
The canvas layers a sharpened 2× WebP backdrop (`background/orivon-backdrop.webp`) with a liquid
warp, slow drift and gradient light under the theme veil, and the software marks in
**Software & Skills** use the real logo files in `logos/`.

## ✨ Features

- 🖼 **Interactive project showcase** — a two-column case-study browser (list ↔ live preview with 3D tilt), all 26 projects in the filtered masonry grid, plus a swipeable horizontal photo row
- 📂 **Case-study modals** — every project opens with objective, challenge, solution, palette & typography
- 🗂 **The Office Studio** — 30 Microsoft Word / Excel / PowerPoint deliverables with a large category presentation, per-deliverable preview and **actual file download**
- 🧭 **My Process** — five scroll-driven steps; the rail pins on desktop, scrolls naturally on mobile
- 🔢 **Six service cards** — from graphic design to virtual assistance, with animated icons
- 🧰 **Software & skills** — interactive tool switcher using the real logo files in `logos/` for CorelDRAW, Word, PowerPoint and Excel; Design + Microsoft Office + Web Development (front end / back end) groups
- 👤 **About** — bio, philosophy, facts, experience timeline, education card and full toolset
- 📄 **Resume kit** — 4 role-specific resumes + cover letters and the complete CV, one click away
- 🎭 **Dual theme** — Orivon Midnight / Ivory, system preference on first visit, remembered per visitor
- ✨ **Signature interactions** — continuous scroll-drawn SVG accent line, magnetic buttons, squash toggles, sliding pill indicators, skeleton-to-image handoffs, origin-aware search + mobile menu
- 🔍 **Working expandable search** — projects, documents, services, tools and sections
- 💬 **Testimonials slider** — autoplay, arrows, dots, swipe
- ✉️ **Working contact form** — mailto-based with a progress button, validation and a real WhatsApp chat preview
- ♿ **Accessible** — skip link, focus states, ARIA on every control, keyboard navigation, reduced-motion support
- 📱 **Fully responsive** — desktop, tablet and mobile with a full-screen mobile menu and 40px touch targets
- 🚀 **Fast by default** — every photo is a display-sized WebP (**60 MB → 3 MB**, −95%) with intrinsic `width`/`height`, so the grid never jumps while images decode
- ⚡ **Zero dependencies** — semantic HTML, modern CSS, vanilla JS

## 📂 Structure

```
portfolio/
├── index.html          # Single-page site (9 sections + footer)
├── css/
│   └── style.css       # Design system + all components
├── js/
│   ├── data.js         # All project & testimonial data
│   └── app.js          # Rendering, filters, tabs, modal, form
├── tools/
│   ├── optimize-assets.py    # Reproducible WebP export + manifest
│   ├── check-asset-refs.py   # Dead-link check for every asset reference
│   └── asset-manifest.json   # Generated: pixel size + bytes per image
├── fonts/              # Clash Display (otf) + Montserrat (ttf) — the only two families
├── logos/              # Software logos used by the Software & Skills section
├── background/         # Backdrop photo layered into the page canvas
└── assets/
    ├── images/         # Design work (WebP) + portrait
    ├── portraits/      # Portrait set of the creative lead (elijah-01…10, WebP)
    └── documents/      # Word / Excel / PowerPoint files, resumes, CV
```

**Brand assets** live in `assets/brand/` — official Orivon mark (`mark.webp`), wordmark (`wordmark.webp`, both light + ivory variants), favicon set (light + dark browser variants, apple-touch-icon) and OG share image, all generated from the client-supplied master files.

**Sections:** Hero → Selected Work → The Office Studio → My Process → Services → Software & Skills → About (+ Studio strip + Experience + Education + Resume kit) → Testimonials → Contact → Footer

**Planning docs** live in `docs/` — dated session records (brand palette application, reference deconstruction, rebrand plan, free-domain guide, image performance pipeline).

## 🛠 Tech

- **HTML5** — semantic, accessible markup
- **CSS3** — custom properties, grid, masonry columns, scroll-driven reveals
- **Vanilla JavaScript** — no frameworks, no build step
- **Images** — WebP exported at display size by `tools/optimize-assets.py` (Pillow); originals parked in git-ignored `_originals/`
- **Deployment** — GitHub Pages

## 🚀 Run locally

```bash
git clone https://github.com/Charliejnr-21/portfolio.git
cd portfolio
python3 -m http.server 8000
# Visit http://localhost:8000
```

### Re-exporting imagery

```bash
pip install pillow
python tools/optimize-assets.py          # convert + print before/after report
python tools/optimize-assets.py --clean  # also park heavy sources in _originals/
python tools/check-asset-refs.py         # confirm every asset link resolves
```

The script never overwrites an original — it writes `assets/**/<name>.webp` beside it, records the final pixel size and byte count in `tools/asset-manifest.json` (the source of the `width`/`height` attributes), and only moves the source files when you pass `--clean`.

---

## 👤 Author

**Elijah Charles Sunday** — Creative Lead, Orivon
- 📧 charliejnr38@gmail.com
- 🐙 [GitHub](https://github.com/Charliejnr-21)
- 📸 [Instagram](https://instagram.com/charliejnr38)
- 🏷️ **Orivon** — Brand Identity · Art Direction · Campaign Design

---

## 📄 License

© 2026 Orivon — Elijah Sunday. All rights reserved.
