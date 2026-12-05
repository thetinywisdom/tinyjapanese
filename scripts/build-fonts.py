"""Trim Zen Maru Gothic to the characters Tiny Japanese uses.

    python3 scripts/build-fonts.py

Writes public/fonts/zen-maru-gothic-500.woff2 and -700.woff2 (one file per
weight, no unicode-range slices) and src/content/data/charset.txt. Run it
again whenever the content or the app's Japanese text changes; the
font-coverage test says when.

Needs Python 3 with fontTools and brotli, and Node (for npx tsx).
"""
import os
import ssl
import subprocess
import sys
import urllib.request
from pathlib import Path

from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "fonts-src"
OUT = ROOT / "public" / "fonts"
CHARSET = ROOT / "src" / "content" / "data" / "charset.txt"
SOURCE = "https://raw.githubusercontent.com/google/fonts/main/ofl/zenmarugothic/"
WEIGHTS = {"500": "ZenMaruGothic-Medium.ttf", "700": "ZenMaruGothic-Bold.ttf"}


def download(name: str) -> Path:
    path = CACHE / name
    if not path.exists():
        CACHE.mkdir(exist_ok=True)
        context = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE"))
        print(f"Downloading {name}")
        with urllib.request.urlopen(SOURCE + name, context=context) as r:
            path.write_bytes(r.read())
    return path


def main() -> int:
    charset = subprocess.run(
        ["npx", "tsx", str(ROOT / "scripts" / "print-charset.ts")],
        check=True, capture_output=True, text=True, cwd=ROOT,
    ).stdout
    parts = subprocess.run(
        ["npx", "tsx", str(ROOT / "scripts" / "print-charset.ts"), "--parts"],
        check=True, capture_output=True, text=True, cwd=ROOT,
    ).stdout
    CHARSET.write_text(charset + "\n", encoding="utf-8")
    print(f"{len(charset)} characters")

    OUT.mkdir(parents=True, exist_ok=True)
    missing_all = set()
    for weight, name in WEIGHTS.items():
        source = download(name)
        cmap = TTFont(source).getBestCmap()
        missing = {ch for ch in charset if ord(ch) not in cmap and ch not in "\n\t"}
        # The extras include filler kana and symbols the font may not draw,
        # and kanji parts (亻, 氵) fall back to the device's Japanese font;
        # every other character that appears in the app must be present.
        extras = (ROOT / "scripts" / "font-extra-chars.txt").read_text(encoding="utf-8")
        required = set(charset) - set(extras) - set(parts)
        fallback = sorted(missing & set(parts))
        if fallback and weight == "500":
            print("Parts drawn by the device font: " + "".join(fallback))
        missing_all |= missing & required
        target = OUT / f"zen-maru-gothic-{weight}.woff2"
        subprocess.run(
            [sys.executable, "-m", "fontTools.subset", str(source), f"--text-file={CHARSET}",
             "--flavor=woff2", "--layout-features=*", f"--output-file={target}"],
            check=True,
        )
        print(f"{target.relative_to(ROOT)}: {target.stat().st_size // 1024} KB")
    ofl = CACHE / "OFL.txt"
    if not ofl.exists():
        context = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE"))
        with urllib.request.urlopen(SOURCE + "OFL.txt", context=context) as r:
            ofl.write_bytes(r.read())
    (OUT / "OFL.txt").write_bytes(ofl.read_bytes())

    if missing_all:
        print("Zen Maru Gothic has no glyph for: " + "".join(sorted(missing_all)), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
