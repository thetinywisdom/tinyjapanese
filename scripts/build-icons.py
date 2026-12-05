"""Draw the app icons: the teal dot from the header on the dark background.

Run once: python3 scripts/build-icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

BG = (0x12, 0x18, 0x16, 255)
DOT = (0x4F, 0xC1, 0xAD, 255)
OUT = Path(__file__).resolve().parent.parent / "public" / "icons"


def icon(size: int, dot_ratio: float, name: str) -> None:
    scale = 4  # draw large, then shrink for smooth edges
    big = size * scale
    img = Image.new("RGBA", (big, big), BG)
    r = big * dot_ratio / 2
    c = big / 2
    ImageDraw.Draw(img).ellipse((c - r, c - r, c + r, c + r), fill=DOT)
    img.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)


OUT.mkdir(parents=True, exist_ok=True)
icon(192, 0.5, "icon-192.png")
icon(512, 0.5, "icon-512.png")
icon(512, 0.36, "maskable-512.png")  # inside the maskable safe zone
icon(180, 0.5, "apple-touch-icon.png")
