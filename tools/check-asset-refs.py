"""check-asset-refs.py — catch dead image/document links before deploying.

Scans every file the browser actually loads (index.html, css/*.css, js/*.js)
for `assets/...` paths and compares them against the files on disk.

    python tools/check-asset-refs.py

Exit code 0 = every reference resolves. Exit code 1 = something is missing
(usually a typo, or an original that was parked in `_originals/` while a
`.webp` reference was forgotten).

Run this after `optimize-assets.py` and after any `--clean`.
"""

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Files the browser requests (HTML, CSS, JS). Generated tools/ output is skipped.
SCAN_EXT = (".html", ".css", ".js")
SKIP_DIRS = {"_originals", "node_modules", ".git", "tools", "docs"}

# `assets/...` up to a quote, whitespace, paren or hash — covers src, href,
# srcset, data-*-src and CSS url() alike.
REF = re.compile(r"assets/[A-Za-z0-9 ._+/'-]+?\.(?:webp|png|jpe?g|svg|ico|pdf|docx|xlsx|pptx|csv)")


def scan_files() -> list[str]:
    found = []
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".")]
        for name in files:
            if name.endswith(SCAN_EXT):
                found.append(os.path.join(base, name))
    return sorted(found)


def main() -> int:
    refs: dict[str, set[str]] = {}
    for path in scan_files():
        with open(path, encoding="utf-8", errors="ignore") as fh:
            text = fh.read()
        rel = os.path.relpath(path, ROOT).replace("\\", "/")
        for hit in REF.findall(text):
            refs.setdefault(hit.rstrip(" .,'"), set()).add(rel)

    missing = []
    for ref in sorted(refs):
        if not os.path.isfile(os.path.join(ROOT, ref)):
            missing.append(ref)

    print(f"Checked {len(refs)} asset references across {len(scan_files())} files.")
    if not missing:
        print("OK — every referenced asset exists.")
        return 0

    print(f"\n{len(missing)} MISSING:")
    for ref in missing:
        print(f"  {ref}   <- {', '.join(sorted(refs[ref]))}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
