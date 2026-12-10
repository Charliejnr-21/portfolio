#!/usr/bin/env python3
"""
ORIVON - asset optimiser
========================
Turns the heavy source artwork (multi-megabyte PNG/JPG exports) into
WebP files sized for how the portfolio actually renders them.

Why: the site shipped ~62 MB of imagery. A 1200x1650 flyer exported as a
PNG is 3-5 MB even though the browser never paints it wider than ~900px.
WebP at the right pixel size cuts that by ~95% with no visible difference.

Usage
-----
    python tools/optimize-assets.py            # convert + report
    python tools/optimize-assets.py --clean    # also move sources to _originals/

Outputs
-------
assets/images/<name>.webp        work pieces   (max 900px wide, q76)
assets/portraits/elijah-NN.webp  portraits     (max 700px wide, q76)
assets/images/profile.webp       hero portrait (max 700px wide, q78)
assets/brand/*.webp              mark / wordmark, alpha preserved
assets/brand/favicon*.png        re-encoded PNGs (browsers still expect PNG)
tools/asset-manifest.json        final pixel sizes + bytes (for width/height attrs)

The originals are never overwritten: `<name>.png` stays on disk until you
pass --clean, which moves it to `_originals/` (git-ignored), so the push
stays light while nothing is lost locally. Files in UNUSED (reference art
the site never requests) are parked the same way, never converted.

After any change, run `python tools/check-asset-refs.py` - it fails if a
page, stylesheet or script still points at an asset that no longer exists.
"""
from __future__ import annotations

import glob
import json
import os
import shutil
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGINALS = os.path.join(ROOT, "_originals")

# (glob, out_dir, max_width, quality)  -----------------------------------
JOBS = [
    ("assets/images/*.png", "assets/images", 900, 76),
    ("assets/images/*.jpg", "assets/images", 900, 76),
    ("assets/portraits/*.png", "assets/portraits", 700, 76),
]

# Single-file jobs: (source, out, max_width, quality)
SINGLE = [
    ("assets/images/profile.png", "assets/images/profile.webp", 700, 78),
]

# Brand marks - tiny on screen (31px / 19px tall) but shipped at 339px /
# 2575px wide. Alpha must survive, so keep RGBA.
BRAND = [
    ("assets/brand/mark.png", "assets/brand/mark.webp", 130, 90),
    ("assets/brand/mark-light.png", "assets/brand/mark-light.webp", 130, 90),
    ("assets/brand/wordmark.png", "assets/brand/wordmark.webp", 480, 90),
    ("assets/brand/wordmark-light.png", "assets/brand/wordmark-light.webp", 480, 90),
]

FAVICONS = [
    "assets/brand/favicon.png",
    "assets/brand/favicon-32.png",
    "assets/brand/favicon-dark.png",
    "assets/brand/apple-touch-icon.png",
]

# Files that ship today but are never requested by the site (reference artwork
# / dead legacy). --clean parks them in _originals/ like the other sources.
UNUSED = [
    "assets/brand/Brand Identity Sheet.png",
]


def human(n: int) -> str:
    return f"{n / 1024:.0f} KB" if n < 1024 * 1024 else f"{n / 1024 / 1024:.2f} MB"


def has_real_alpha(im: Image.Image) -> bool:
    """True only when the image genuinely uses transparency."""
    if im.mode not in ("RGBA", "LA", "PA"):
        return False
    alpha = im.convert("RGBA").getchannel("A")
    return alpha.getextrema()[0] < 255


def shrink(im: Image.Image, max_width: int) -> Image.Image:
    """Downscale to max_width (never upscale), keeping the aspect ratio."""
    w, h = im.size
    if w <= max_width:
        return im
    return im.resize((max_width, round(h * max_width / w)), Image.LANCZOS)


def source_path(rel: str) -> str | None:
    """Live source if it is still in the tree, else the copy --clean parked."""
    for base in (ROOT, ORIGINALS):
        full = os.path.join(base, rel)
        if os.path.exists(full):
            return full
    return None


def convert(src: str, out: str, max_width: int, quality: int,
            manifest: dict) -> tuple[int, int]:
    """Write one WebP. Returns (bytes_before, bytes_after)."""
    full = source_path(src)
    before = os.path.getsize(full)
    with Image.open(full) as raw:
        raw.load()
        im = shrink(raw, max_width)
        im = im.convert("RGBA") if has_real_alpha(im) else im.convert("RGB")
        os.makedirs(os.path.dirname(os.path.join(ROOT, out)), exist_ok=True)
        im.save(os.path.join(ROOT, out), "WEBP", quality=quality, method=6)
        manifest[out.replace("\\", "/")] = {"w": im.size[0], "h": im.size[1],
                                            "bytes": os.path.getsize(os.path.join(ROOT, out))}
    return before, os.path.getsize(os.path.join(ROOT, out))


def move_to_originals(path: str) -> None:
    """Park a heavy source file outside the deployed tree (git-ignored)."""
    dest = os.path.join(ORIGINALS, path)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if not os.path.exists(dest):
        shutil.move(os.path.join(ROOT, path), dest)


def collect(pattern: str) -> list[str]:
    """Relative source paths for a glob: live tree first, then _originals/."""
    rels: list[str] = []
    for base in (ROOT, ORIGINALS):
        for full in sorted(glob.glob(os.path.join(base, pattern))):
            rel = os.path.relpath(full, base).replace("\\", "/")
            if rel not in rels:
                rels.append(rel)
    return rels


def main() -> int:
    clean = "--clean" in sys.argv
    manifest: dict = {}
    rows: list[tuple[str, int, int]] = []

    for pattern, out_dir, width, quality in JOBS:
        for rel in collect(pattern):
            if rel.endswith(("logo.png", "profile.png")):
                continue                          # logo: unused legacy; profile: SINGLE
            out = os.path.join(out_dir,
                              os.path.splitext(os.path.basename(rel))[0] + ".webp")
            rows.append((out, *convert(rel, out, width, quality, manifest)))

    for src, out, width, quality in SINGLE:
        if source_path(src):
            rows.append((out, *convert(src, out, width, quality, manifest)))

    for src, out, width, quality in BRAND:
        if source_path(src):
            rows.append((out, *convert(src, out, width, quality, manifest)))

    # Favicons must stay PNG; re-encode them losslessly-optimised at the same size.
    for rel in FAVICONS:
        full = os.path.join(ROOT, rel)
        if not os.path.exists(full):
            continue
        before = os.path.getsize(full)
        with Image.open(full) as im:
            im.load()
            im.save(full, "PNG", optimize=True)
        rows.append((rel, before, os.path.getsize(full)))

    # Merge into the existing manifest so a run with parked sources can never
    # wipe recorded dimensions for files it did not touch.
    manifest_path = os.path.join(ROOT, "tools/asset-manifest.json")
    merged: dict = {}
    if os.path.exists(manifest_path):
        with open(manifest_path, encoding="utf-8") as fh:
            merged = json.load(fh)
    merged.update(manifest)
    with open(manifest_path, "w", encoding="utf-8") as fh:
        json.dump(merged, fh, indent=2, sort_keys=True)

    print(f"{'file':<54} {'before':>9} {'after':>9} {'saved':>7}")
    print("-" * 82)
    tb = ta = 0
    for name, before, after in rows:
        tb += before
        ta += after
        pct = 0 if not before else round(100 - after * 100 / before)
        print(f"{name:<54} {human(before):>9} {human(after):>9} {pct:>6}%")
    print("-" * 82)
    print(f"{'TOTAL':<54} {human(tb):>9} {human(ta):>9} "
          f"{round(100 - ta * 100 / tb) if tb else 0:>6}%")

    if clean:
        for pattern, _out, _w, _q in JOBS:
            for src in sorted(glob.glob(os.path.join(ROOT, pattern))):
                move_to_originals(os.path.relpath(src, ROOT).replace("\\", "/"))
        for src, _out, _w, _q in SINGLE + BRAND:
            if os.path.exists(os.path.join(ROOT, src)):
                move_to_originals(src)
        for src in UNUSED:
            if os.path.exists(os.path.join(ROOT, src)):
                move_to_originals(src)
        print(f"\nSources moved to {os.path.relpath(ORIGINALS, ROOT)}/ (git-ignored).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
