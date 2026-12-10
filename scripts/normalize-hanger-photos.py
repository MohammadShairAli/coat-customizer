"""Put every hanger photo of a kind on the same canvas so garments show at the same size.

The source photos have different canvas shapes and margins, so when each one is fitted into
the same card, some garments come out visibly smaller. This crops each photo to the garment
(hanger included), scales it to a fixed height, and centres it on a canvas shared by its kind.

Reads  public/assets/look-NN/{jacket-hanger,shirt-hanger,trousers}.png  (originals, untouched)
Writes public/assets/look-NN/{jacket,shirt,trouser}.png                  (used by the shop)

Run from the project root:  python scripts/normalize-hanger-photos.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "assets"

# source name -> (output name, canvas width, canvas height, garment height on that canvas)
KINDS = {
    "jacket-hanger": ("jacket", 1000, 1400, 1340),
    "shirt-hanger": ("shirt", 1000, 1400, 1340),
    "trousers": ("trouser", 640, 1600, 1560),
}


def normalize(src: Path, dst: Path, width: int, height: int, garment_height: int) -> None:
    im = Image.open(src).convert("RGBA")
    # bounding box of anything visibly opaque, ignoring faint fringe pixels
    box = im.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()
    garment = im.crop(box)
    scale = garment_height / garment.height
    garment = garment.resize((round(garment.width * scale), garment_height), Image.LANCZOS)
    if garment.width > width:
        raise SystemExit(f"{src}: garment is {garment.width}px wide, wider than the {width}px canvas")
    canvas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    canvas.alpha_composite(garment, ((width - garment.width) // 2, (height - garment_height) // 2))
    canvas.save(dst, optimize=True)
    print(f"{dst.relative_to(ROOT.parent.parent)}  garment {garment.width}x{garment_height} on {width}x{height}")


for look in sorted(ROOT.glob("look-*")):
    for source, (output, width, height, garment_height) in KINDS.items():
        normalize(look / f"{source}.png", look / f"{output}.png", width, height, garment_height)
