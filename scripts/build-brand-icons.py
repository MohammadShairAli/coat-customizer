"""Rasterize the Suitique brand mark (app/icon.svg) into app/favicon.ico and app/apple-icon.png.

The shapes mirror app/icon.svg on a 64x64 grid. Run from the project root:
    python scripts/build-brand-icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

INK = "#111315"
PAPER = "#f6f5f2"
ACCENT = "#b85d3b"
LEFT = [(15, 11), (25, 11), (32, 40), (29, 47), (17, 25), (20, 21), (15, 19)]
RIGHT = [(64 - x, y) for x, y in LEFT]

ROOT = Path(__file__).resolve().parent.parent


def render(size: int, rounded: bool) -> Image.Image:
    ss = 8  # supersample for smooth edges
    s = size * ss / 64
    img = Image.new("RGBA", (size * ss, size * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, size * ss - 1, size * ss - 1], radius=14 * s, fill=INK)
    else:
        d.rectangle([0, 0, size * ss, size * ss], fill=INK)
    for poly in (LEFT, RIGHT):
        d.polygon([(x * s, y * s) for x, y in poly], fill=PAPER)
    r = 3.4 * s
    d.ellipse([32 * s - r, 53 * s - r, 32 * s + r, 53 * s + r], fill=ACCENT)
    return img.resize((size, size), Image.LANCZOS)


render(256, rounded=True).save(
    ROOT / "app" / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (256, 256)]
)
# iOS applies its own corner mask, so the apple icon is a full square.
render(180, rounded=False).save(ROOT / "app" / "apple-icon.png")
print("wrote app/favicon.ico and app/apple-icon.png")
